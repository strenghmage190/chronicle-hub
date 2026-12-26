import { useState, useEffect, useRef } from "react";
import {
  loadWikiDraft,
  saveWikiDraft,
  loadWikiVersions,
} from "@/lib/firebase/wikiStudio";
import { formatFirebaseError } from "@/lib/firebase/auth";
import type { Article, Kind } from "./worldData";
import {
  draftWrite,
  draftConflicts,
  patchDiff,
  revisionLabels,
} from "./wikiRevision";

type Version = {
  time: string;
  patch: Partial<Article>;
  changes?: Partial<Article>;
  author?: string;
  uid?: string;
};
type Draft = Version & { base?: Partial<Article> };

export function useWikiDraft(
  scope: string,
  campaign: string,
  kind: Kind,
  uid: string,
  source: Article,
  patch: Partial<Article>,
  busy: boolean,
) {
  const key = scope + ":draft";
  const [pending, setPending] = useState<Draft | null>();
  const [status, setStatus] = useState("");
  const [retry, setRetry] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const last = useRef<Partial<Article> | null>(null);
  const writing = useRef(false);
  const [lastSyncedPatch, setSynced] = useState<Partial<Article>>();
  const [error, setError] = useState("");
  const id = source.id;
  const localValue = useRef<string | null>(null);
  const [storageError, setStorageError] = useState(false);
  const [connected, setConnected] = useState(true);
  useEffect(() => {
    const check = () => setConnected(navigator.onLine);
    check();
    window.addEventListener("online", check);
    window.addEventListener("offline", check);
    return () => {
      window.removeEventListener("online", check);
      window.removeEventListener("offline", check);
    };
  }, []);
  function localCopy() {
    try {
      const raw = localStorage.getItem(key) ?? sessionStorage.getItem(key);
      localValue.current = raw;
      const row = raw ? JSON.parse(raw) : null;
      if (
        row?.patch &&
        typeof row.time === "string" &&
        typeof row.patch === "object"
      )
        return row as Draft;
    } catch {}
    return null;
  }
  useEffect(() => {
    let active = true;
    setError("");
    const local = localCopy();
    if (local) setPending(local);
    loadWikiDraft(campaign, kind, id, uid).then(
      (draft) => {
        if (active) {
          setPending(
            local && (!draft || local.time > draft.time) ? local : draft,
          );
          setSynced(draft?.patch);
        }
      },
      (e) => {
        if (!active) return;
        if (local) setPending(local);
        setError(formatFirebaseError(e));
      },
    );
    return () => {
      active = false;
    };
  }, [campaign, kind, id, uid, key, retry]);
  function forgetLocal() {
    try {
      // Another tab may already have replaced this copy.
      if (sessionStorage.getItem(key) === localValue.current)
        sessionStorage.removeItem(key);
      if (localStorage.getItem(key) === localValue.current)
        localStorage.removeItem(key);
      localValue.current = null;
    } catch {}
  }
  useEffect(() => {
    if (pending || busy) return;
    const dirty = patchDiff(source, patch);
    if (!dirty.length) {
      if (pending === null) forgetLocal();
      return;
    }
    const base = Object.fromEntries(dirty.map((k) => [k, source[k]]));
    try {
      const saved = JSON.stringify({
        time: new Date().toISOString(),
        patch,
        base,
      });
      localStorage.setItem(key, saved);
      localValue.current = saved;
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [patch, pending]);
  const latest = useRef(patch);
  latest.current = patch;
  async function sync(remove = false) {
    if (
      writing.current ||
      pending === undefined ||
      error ||
      busy ||
      (!remove && (pending || !Object.keys(patch).length))
    )
      return;
    const base = Object.fromEntries(
      Object.keys(patch)
        .filter((k) => source[k as keyof Article] !== undefined)
        .map((k) => [k, source[k as keyof Article]]),
    );
    writing.current = true;
    setSyncing(true);
    try {
      await saveWikiDraft(
        campaign,
        kind,
        id,
        uid,
        remove ? null : patch,
        base,
        lastSyncedPatch ?? null,
      );
      if (
        latest.current === patch &&
        (!remove || !patchDiff(source, patch).length)
      )
        forgetLocal();
      setSynced(remove ? undefined : patch);
      setStatus(remove ? "Rascunho excluído." : "Rascunho sincronizado.");
      if (remove) setPending(null);
    } catch (e) {
      setStatus(formatFirebaseError(e));
    } finally {
      last.current = patch;
      writing.current = false;
      setSyncing(false);
    }
  }
  useEffect(() => {
    if (
      pending !== null ||
      busy ||
      syncing ||
      error ||
      last.current === patch ||
      !connected ||
      draftWrite(source, patch, lastSyncedPatch) === undefined
    )
      return;
    const erase = draftWrite(source, patch, lastSyncedPatch) === null;
    const timer = window.setTimeout(() => void sync(erase), erase ? 0 : 2500);
    return () => window.clearTimeout(timer);
  }, [pending, busy, syncing, error, patch, connected, lastSyncedPatch]);
  useEffect(() => {
    function retrySync() {
      last.current = null;
      if (error) setRetry((n) => n + 1);
    }
    window.addEventListener("online", retrySync);
    return () => window.removeEventListener("online", retrySync);
  }, [error]);
  return {
    pending,
    syncing,
    sync,
    forgetLocal,
    lastSyncedPatch: pending ? undefined : lastSyncedPatch,
    status: storageError
      ? "Cópia local indisponível. Salve antes de fechar."
      : !connected
        ? "Sem conexão · recuperação local"
        : syncing
          ? "Sincronizando rascunho…"
          : last.current === patch
            ? status
            : "",
    error,
    retry: () => setRetry((n) => n + 1),
    accept: () => {
      setPending(null);
    },
  };
}

export function show(value: unknown): string {
  if (value == null || value === "") return "—";
  if (typeof value === "boolean") return value ? "Sim" : "Não";
  if (Array.isArray(value)) return value.map(show).join(" · ") || "—";
  if (typeof value === "object")
    return Object.entries(value)
      .map(([k, v]) => k + " · " + show(v))
      .join("\n");
  return String(value);
}

export function Revision({
  current,
  version,
  restore,
  draft = false,
}: {
  current: Article;
  version: Draft;
  restore: (patch: Partial<Article>) => void;
  draft?: boolean;
}) {
  const keys = patchDiff(current, version.patch);
  const conflicts = version.base
    ? draftConflicts(current, version.base, version.patch)
    : [];
  const review = conflicts.length > 0 || keys.includes("gallery");
  return (
    <div className="space-y-2">
      <details>
        <summary className="min-h-11 cursor-pointer py-2">
          {draft ? "Rascunho de " : "Antes de "}
          {version.time.includes("T")
            ? new Date(version.time).toLocaleString("pt-BR")
            : version.time}{" "}
          {(version.author || version.uid) && (
            <span> · {version.author || version.uid} </span>
          )}
          · {keys.length ? "Comparar alterações" : "Igual à edição atual"}
        </summary>
        {keys.map((key) => (
          <section
            className="border-l-2 border-[var(--border-strong)] pl-3 my-3"
            key={key}
          >
            <h4 className="font-semibold">
              {revisionLabels[key] ?? key}
              {conflicts.includes(key) ? " · Conflito" : ""}
            </h4>
            <div className="grid gap-3 sm:grid-cols-2 text-sm">
              {[
                current,
                version.patch,
                ...(version.changes ? [version.changes] : []),
              ].map((data, i) => (
                <div className="min-w-0" key={i}>
                  <strong>
                    {i === 2
                      ? "Salvo nesta versão"
                      : i
                        ? draft
                          ? "Rascunho"
                          : "Anterior"
                        : "Em edição"}
                  </strong>
                  <p className="whitespace-pre-wrap">{show(data[key])}</p>
                </div>
              ))}
            </div>
          </section>
        ))}
      </details>
      {conflicts.length > 0 && (
        <p role="alert">
          Há campos alterados desde o rascunho. Compare antes de recuperar.
        </p>
      )}
      {keys.length > 0 && (
        <button
          className="world-shortcut"
          type="button"
          onClick={() => {
            if (
              review &&
              !window.confirm(
                "Substituir na edição atual os campos indicados, incluindo possíveis conflitos ou imagens? Revise antes de salvar.",
              )
            )
              return;
            restore(Object.fromEntries(keys.map((k) => [k, version.patch[k]])));
          }}
        >
          {draft ? "Recuperar" : "Restaurar na edição"}
        </button>
      )}
    </div>
  );
}
export function WikiRevisions({
  campaign,
  kind,
  current,
  restore,
  scope,
}: {
  campaign: string;
  kind: Kind;
  current: Article;
  restore: (patch: Partial<Article>) => void;
  scope: string;
}) {
  const [versions, setVersions] = useState<Version[]>();
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const id = current.id;
  useEffect(() => {
    let active = true;
    setError("");
    loadWikiVersions(campaign, kind, id).then(
      (rows) => {
        if (!active) return;
        let previous: Version[] = [];
        try {
          previous = JSON.parse(sessionStorage.getItem(scope) ?? "[]");
        } catch {}
        setVersions([...rows, ...previous]);
      },
      (e) => {
        if (active) setError(formatFirebaseError(e));
      },
    );
    return () => {
      active = false;
    };
  }, [campaign, kind, id, scope, attempt]);
  return (
    <>
      <h3 className="studio-heading">Versões anteriores</h3>
      {error ? (
        <p role="alert">
          {error}{" "}
          <button type="button" onClick={() => setAttempt((n) => n + 1)}>
            Tentar novamente
          </button>
        </p>
      ) : !versions ? (
        <p>Carregando versões…</p>
      ) : versions.length === 0 ? (
        <p>Nenhuma versão anterior.</p>
      ) : (
        versions.map((v, i) => (
          <Revision key={i} version={v} current={current} restore={restore} />
        ))
      )}
    </>
  );
}
