"use client";

import { ArrowUpRight, Terminal } from "lucide-react";
import { mentionDraft, publicLines } from "@/lib/wiki/mentions";
import { useMemo, useState, type FormEvent } from "react";
import type { CampaignSystem } from "@/lib/systems/types";
import {
  runWikiTerminalCommand,
  type TerminalEntryRef,
} from "@/lib/wiki/wikiBlocks";
import type { Kind, WorldData } from "./worldData";

interface WikiTerminalViewProps {
  system?: CampaignSystem;
  world: WorldData;
  gm: boolean;
  onOpenEntry: (kind: Kind, id: string) => void;
  onExitTerminal: () => void;
}

interface LogItem {
  id: string;
  command?: string;
  lines: string[];
  target?: TerminalEntryRef;
}

export function WikiTerminalView({
  system,
  world,
  gm,
  onOpenEntry,
  onExitTerminal,
}: WikiTerminalViewProps) {
  const [input, setInput] = useState("");
  const [logs, setLogs] = useState<LogItem[]>([
    {
      id: "boot",
      lines: [
        "CONEXÃO ESTABELECIDA. Digite 'help' ou use os atalhos abaixo.",
      ],
    },
  ]);

  const entries = useMemo<TerminalEntryRef[]>(() => {
    const summary = (text = "") => mentionDraft(publicLines(text),world.targets).text;
    const npcEntries: TerminalEntryRef[] = world.npcs.map((n) => ({
      kind: "npc",
      id: n.id,
      name: n.name,
      subtitle: n.details?.roleTitle || n.details?.affiliation || "NPC",
      summary: summary(n.details?.publicBio),
      restricted: !gm && n.visibilityState === "partial",
    }));
    const facEntries: TerminalEntryRef[] = world.factions.map((f) => ({
      kind: "faction",
      id: f.id,
      name: f.name,
      subtitle: f.leaderName || "Facção",
      summary: summary(f.philosophy),
    }));
    const locEntries: TerminalEntryRef[] = world.locations.map((l) => ({
      kind: "location",
      id: l.id,
      name: l.name,
      subtitle: l.district || "Local",
      summary: summary(l.description),
    }));
    return [...npcEntries, ...facEntries, ...locEntries];
  }, [world.npcs, world.factions, world.locations, world.targets, gm]);

  const headerTitle =
    system === "vtm_v5" || system === "vtm_v20"
      ? "SCHRECKNET // NÓ DE CRÔNICA"
      : system === "ordem_paranormal"
        ? "ARQUIVO ECDISE // TERMINAL DE CAMPO"
        : "TERMINAL DA CRÔNICA // ACERVO";

  const execute = (rawCmd: string) => {
    const res = runWikiTerminalCommand(rawCmd, entries);
    if (res.clear) {
      setLogs([]);
      return;
    }
    if (res.openTarget) {
      onOpenEntry(res.openTarget.kind, res.openTarget.id);
      return;
    }
    setLogs((prev) => [
      ...prev.slice(-24),
      {
        id: `${Date.now()}-${prev.length}`,
        command: rawCmd,
        lines: res.lines,
        target: res.matchedEntry,
      },
    ]);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    execute(input);
    setInput("");
  };

  return (
    <section className="vvd-terminal space-y-4 p-4 sm:p-5" aria-label="Modo Terminal da Wiki">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-current/20 pb-3">
        <div className="flex items-center gap-2 text-xs font-bold tracking-wider">
          <Terminal className="h-4 w-4 shrink-0" aria-hidden />
          <span>{headerTitle}</span>
        </div>

        <button
          type="button"
          onClick={onExitTerminal}
          className="min-h-[40px] rounded-[var(--vvd-radius-sm)] border border-current/35 px-3 text-xs font-semibold hover:bg-white/10"
        >
          Voltar ao Estúdio
        </button>
      </header>

      <div className="flex flex-wrap gap-1.5">
        {["ls", "ls npcs", "ls factions", "ls locations", "help", "clear"].map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={() => execute(cmd)}
            className="min-h-[36px] rounded-[var(--vvd-radius-sm)] border border-current/30 bg-black/25 px-2.5 text-xs hover:border-current"
          >
            {cmd}
          </button>
        ))}
      </div>

      <div className="chronicle-scroll max-h-[360px] space-y-3 overflow-y-auto rounded-[var(--vvd-radius-sm)] border border-current/20 bg-black/35 p-3 text-xs leading-relaxed">
        {logs.map((entry) => (
          <div key={entry.id} className="space-y-1">
            {entry.command ? (
              <p className="opacity-75">&gt; {entry.command}</p>
            ) : null}
            {entry.lines.map((line, i) => (
              <p key={i} className="whitespace-pre-wrap">
                {line}
              </p>
            ))}
            {entry.target ? (
              <button
                type="button"
                onClick={() => onOpenEntry(entry.target!.kind, entry.target!.id)}
                className="mt-1 inline-flex min-h-[36px] items-center gap-1 rounded border border-current/40 px-2.5 text-[11px] font-bold hover:bg-white/10"
              >
                Abrir no Estúdio <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Digite um comando (ex.: ls npcs, cat Helena, search porto)..."
          className="min-h-[44px] flex-1 rounded-[var(--vvd-radius-sm)] border border-current/35 bg-black/40 px-3 text-xs text-current placeholder:opacity-55 focus:outline-none"
        />
        <button
          type="submit"
          className="min-h-[44px] rounded-[var(--vvd-radius-sm)] border border-current px-4 text-xs font-bold hover:bg-white/10"
        >
          Executar
        </button>
      </form>
    </section>
  );
}
