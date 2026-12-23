import { useState, type ReactNode } from "react";
import { ChevronDown, Lock, Search, X } from "lucide-react";
import type { DiceLogEntry } from "@/lib/v5/types";
import { historyFilter, resultGroups, rollIdentity, type HistoryCharacter, type ResultGroup } from "@/lib/dice/rollHistory";
import { v5RollDisplay } from "@/lib/dice/v5RollDisplay";
import { RollTime } from "./LatestRoll";
import "./roll-history.css";

export function useHistorySearch(characters?: HistoryCharacter[], authors?: Record<string, string>) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<ResultGroup>("");
  const active = !!(query.trim() || group);
  const controls = (
    <div className="journal-search">
      <label>
        <Search size={15} aria-hidden />
        <input
          className="input-dark"
          type="search"
          placeholder="Nome ou perícia"
          aria-label="Buscar personagem, jogador ou perícia"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <select
        className="input-dark"
        aria-label="Filtrar por resultado"
        value={group}
        onChange={(e) => setGroup(e.target.value as ResultGroup)}
      >
        <option value="">Resultado</option>
        {Object.keys(resultGroups).map((g) => (
          <option key={g}>{g}</option>
        ))}
      </select>
      {active && (
        <button
          type="button"
          aria-label="Limpar busca e resultado"
          onClick={() => {
            setQuery("");
            setGroup("");
          }}
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
  return {
    active,
    controls,
    matches: historyFilter(query, group, characters, authors),
    key: JSON.stringify([query, group]),
  };
}

const verdicts: Record<string, string> = {
  critical: "Crítico",
  botch: "Falha crítica",
  fumble: "Desastre",
  success: "Sucesso",
  failure: "Falha",
  pressure: "Pressão",
};

export function RollRow({
  entry,
  latest,
  children,
  characters,
  authors,
}: {
  entry: DiceLogEntry;
  latest: boolean;
  children: ReactNode;
  characters?: HistoryCharacter[];
  authors?: Record<string, string>;
}) {
  const [choice, setChoice] = useState<boolean>();
  const [broken, setBroken] = useState<string>();
  const open = choice ?? latest;
  const { actor, author, portrait } = rollIdentity(entry, characters, authors);
  const night = entry.system === "vtm_v5" ? v5RollDisplay(entry) : undefined;
  const outcome = night?.outcome ?? entry.outcome;
  const verdict = night?.verdict?.title ?? (Object.hasOwn(verdicts, outcome) ? verdicts[outcome] : "");
  const summary = night?.summary || entry.summary;
  return (
    <div className="journal-row" data-rpg={entry.system} data-result={outcome}>
      <button className="journal-toggle" type="button" aria-expanded={open} onClick={() => setChoice(!open)}>
        <span className="journal-portrait" aria-hidden>
          {portrait && broken !== portrait ? (
            <img src={portrait} alt="" width={38} height={38} loading="lazy" onError={() => setBroken(portrait)} />
          ) : (
            actor
              .split(/\s+/)
              .slice(0, 2)
              .map((word) => word[0])
              .join("")
              .toUpperCase()
          )}
        </span>
        <span className="journal-identity">
          <span>
            <b>{actor}</b>
            <RollTime entry={entry} />
          </span>
          {open && author && author !== actor && <small>{author}</small>}
          <strong>{entry.label}</strong>
          {entry.isSecret && (
            <small className="journal-secret">
              <Lock size={12} aria-hidden /> Secreta
            </small>
          )}
          {!open && (
            <span className="journal-preview">
              {verdict && !summary?.toLowerCase().startsWith(verdict.toLowerCase()) && <b>{verdict} · </b>}
              {summary}
            </span>
          )}
        </span>
        <ChevronDown size={16} aria-hidden />
      </button>
      {open && (
        <div className="journal-content" data-revealed={choice || undefined}>
          {children}
        </div>
      )}
    </div>
  );
}
