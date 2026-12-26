import { useEffect, useRef, useState } from "react";
import { draftScope } from "./worldDrafts";
import type { CampaignSystem } from "@/lib/systems/types";

export function useForgeRecovery<T extends { name: string }>(
  uid: string,
  campaign: string,
  system: CampaignSystem,
  seed: string | undefined,
  current: T,
  valid: (row: T) => boolean,
  restore: (row: T) => void,
) {
  const key = draftScope(uid, campaign, system, undefined, seed) + ":forge";
  const initial = useRef(JSON.stringify(current));
  const [saved, setSaved] = useState<T | null>(() => {
    try {
      const row = JSON.parse(sessionStorage.getItem(key) ?? "null");
      return row && typeof row.name === "string" && valid(row) ? row : null;
    } catch {
      return null;
    }
  });
  const [failed, setFailed] = useState(false);
  const serialized = JSON.stringify(current);
  const finished = useRef(false);
  function clear() {
    finished.current = true;
    try {
      sessionStorage.removeItem(key);
    } catch {}
  }
  useEffect(() => {
    if (saved || finished.current) return;
    try {
      if (serialized === initial.current) sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, serialized);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [key, saved, serialized]);
  const notice = saved ? (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[var(--border)] p-3 text-sm">
      <span className="mr-auto break-words">
        Rascunho nesta aba · {saved.name || "Sem nome"}
      </span>
      <button
        type="button"
        className="btn-accent min-h-11 px-3"
        onClick={() => {
          restore(saved);
          setSaved(null);
        }}
      >
        Retomar Forja
      </button>
      <button
        type="button"
        className="btn-ghost-glass min-h-11 px-3"
        onClick={() => setSaved(null)}
      >
        Descartar rascunho
      </button>
    </div>
  ) : failed ? (
    <p role="alert">Não foi possível guardar a Forja nesta aba.</p>
  ) : null;
  return {
    notice,
    clear,
    canClose: () =>
      (!failed && (!saved || serialized === initial.current)) ||
      window.confirm(
        "Os novos ajustes não foram guardados. Fechar mesmo assim?",
      ),
  };
}
