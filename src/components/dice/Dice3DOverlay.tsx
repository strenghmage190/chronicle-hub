"use client";

import { X } from "lucide-react";
import { extractVisualDiceFromLog } from "@/lib/dice/dice3dFaces";
import { v5RollDisplay } from "@/lib/dice/v5RollDisplay";
import type { DiceLogEntry } from "@/lib/v5/types";
import { V5RollSummary } from "./v5/V5RollSummary";
import { seals } from "./rollSeals";
import "./roll-notice.css";

const verdicts: Record<string, string> = {
  success: "Sucesso",
  failure: "Falha",
  critical: "Crítico",
  botch: "Falha crítica",
  fumble: "Desastre",
  pressure: "Pressão",
};

export function Dice3DOverlay({
  entry,
  showDice,
  onDismiss,
}: {
  entry: DiceLogEntry;
  showDice: boolean;
  onDismiss: () => void;
}) {
  if (entry.isSecret) return null;
  const night = entry.system === "vtm_v5";
  const result = night ? v5RollDisplay(entry).outcome : entry.outcome;
  const verdict = Object.hasOwn(verdicts, result) ? verdicts[result] : "";
  const faces = showDice && !night ? extractVisualDiceFromLog(entry, Infinity) : [];
  const name = entry.details?.characterName;
  const actor = typeof name === "string" && name.trim() ? name : entry.rollerName;
  return (
    <button
      type="button"
      className="roll-notice no-print"
      data-system={entry.system}
      data-result={result}
      onClick={onDismiss}
      title="Dispensar resultado"
    >
      <svg
        className="notice-emblem"
        viewBox="0 0 48 48"
        width="48"
        height="48"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <circle cx="24" cy="24" r="22" strokeWidth="1" strokeDasharray="31 4 1 4 1 4" />
        <g transform="translate(8 8)">
          <path d={seals[entry.system]} />
        </g>
        {result === "bestial_failure" && (
          <path className="notice-rend" d="M4 28 25 4 9 28ZM10 39 37 6 16 38ZM22 44 44 16 27 42Z" />
        )}
        {result === "botch" && <path className="notice-rend" d="m28 1-9 20 8-1-8 27 14-31-9 1Z" />}
      </svg>
      <span className="notice-copy">
        <span className="notice-actor">{actor}</span>
        <strong>{entry.label}</strong>
        {night ? (
          <V5RollSummary entry={entry} preview showDice={showDice} />
        ) : (
          <>
            <span className="notice-summary">
              {verdict && !entry.summary.toLowerCase().startsWith(verdict.toLowerCase()) && <b>{verdict} · </b>}
              {entry.summary}
            </span>
            {faces.length > 0 && (
              <span className="notice-faces">
                {faces.slice(0, 5).map((face, idx) => (
                  <span
                    key={face.id}
                    data-tone={face.tone}
                    data-discarded={face.discarded || undefined}
                    title={face.discarded ? "Descartado" : undefined}
                    className="vvd-die-cube"
                    style={{ animationDelay: idx * 30 + "ms" }}
                  >
                    {face.value}
                    <small>d{face.sides}</small>
                  </span>
                ))}
                {faces.length > 5 && <small>+{faces.length - 5}</small>}
              </span>
            )}
          </>
        )}
      </span>
      <X size={17} aria-hidden />
    </button>
  );
}
