import { paragraphChanges } from "@/lib/wiki/narrative";
import { wikiSearchKey } from "@/lib/wiki/mentions";
import { useState, useEffect, useRef, useMemo } from "react";
import {
  loadWikiDraft,
  saveWikiDraft,
  wikiPage,
} from "@/lib/firebase/wikiStudio";
import { formatFirebaseError } from "@/lib/firebase/auth";
import type { Article, Kind } from "./worldData";
import {
  historicalStates,
  removedContent,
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
            <span> · {authorName(version)} </span>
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
            {!draft && keys.length > 1 && (
              <button
                className="world-shortcut"
                type="button"
                onClick={() => {
                  if (
                    key === "gallery" &&
                    !window.confirm(
                      "Substituir a galeria em edição? Revise antes de salvar.",
                    )
                  )
                    return;
                  restore({ [key]: version.patch[key] });
                }}
              >
                Restaurar apenas este campo
              </button>
            )}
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

type HistoryProps = {
  campaign: string;
  kind: Kind;
  current: Article;
  source: Article;
  restore: (patch: Partial<Article>) => void;
  scope: string;
};
type Cursor = Awaited<ReturnType<typeof wikiPage>>["cursor"];
function validVersion(row: unknown): row is Version {
  if (!row || typeof row !== "object") return false;
  const { time, patch, author } = row as Version;
  return (
    typeof time === "string" &&
    (author == null || typeof author === "string") &&
    !!patch &&
    typeof patch === "object" &&
    !Array.isArray(patch) &&
    (patch.gallery == null ||
      (Array.isArray(patch.gallery) &&
        patch.gallery.every(
          (img) =>
            img && typeof img.id === "string" && typeof img.url === "string",
        )))
  );
}
function authorName(version: Version) {
  return version.author && version.author !== version.uid
    ? version.author
    : "Autoria não informada";
}
function label(version: Version) {
  const date = new Date(version.time);
  return (
    (Number.isNaN(+date) ? version.time : date.toLocaleString("pt-BR")) +
    " · " +
    authorName(version)
  );
}

export function WikiRevisions(props: HistoryProps) {
  return (
    <History
      key={JSON.stringify([
        props.scope,
        props.campaign,
        props.kind,
        props.current.id,
      ])}
      {...props}
    />
  );
}

function History({
  campaign,
  kind,
  current,
  source,
  restore,
  scope,
}: HistoryProps) {
  const [versions, setVersions] = useState<Version[]>([]);
  const [earlier, setEarlier] = useState<Version[]>([]);
  const [cursor, setCursor] = useState<Cursor>();
  const [request, setRequest] = useState<{ after?: Cursor }>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [scan, scanAll] = useState(false),
    [term, search] = useState("");
  const [author, setAuthor] = useState("");
  const [date, setDate] = useState("");
  const [left, setLeft] = useState(-1);
  const [right, setRight] = useState(0);
  const id = current.id;

  useEffect(() => {
    let active = true;
    setError("");
    setLoading(true);
    wikiPage(campaign, kind, id, "wikiVersions", request.after).then(
      ({ rows, cursor }) => {
        if (!active) return;
        if (!request.after) {
          try {
            const local: unknown = JSON.parse(
              sessionStorage.getItem(scope) ?? "[]",
            );
            if (Array.isArray(local)) setEarlier(local.filter(validVersion));
          } catch {}
        }
        const page = rows.filter(validVersion) as Version[];
        setVersions((previous) =>
          request.after ? [...previous, ...page] : page,
        );
        setCursor(cursor);
        setLoading(false);
      },
      (error) => {
        if (!active) return;
        setError(formatFirebaseError(error));
        setLoading(false);
      },
    );
    return () => {
      active = false;
    };
  }, [campaign, kind, id, scope, request]);

  useEffect(() => {
    if (!scan || loading || error) return;
    if (!cursor) {
      scanAll(false);
      return;
    }
    setLoading(true);
    setRequest({ after: cursor });
  }, [scan, cursor, loading, error]);
  const states = useMemo(
    () => historicalStates(source, versions),
    [source, versions],
  );
  const trash = useMemo(
    () => removedContent(current, versions),
    [current, versions],
  );
  function matches(v: Version) {
    const day = new Date(v.time).toLocaleDateString("sv-SE");
    return (
      (!date || date === day) &&
      (!term.trim() ||
        wikiSearchKey(
          Object.entries({ ...v.patch, ...v.changes })
            .map(([k, val]) =>
              [
                revisionLabels[k as keyof Article] ?? k,
                show(val),
                show(v.patch[k as keyof Article]),
              ].join(" "),
            )
            .join(" "),
        ).includes(wikiSearchKey(term.trim()))) &&
      wikiSearchKey(authorName(v)).includes(wikiSearchKey(author.trim()))
    );
  }
  const visible = versions
    .map((v, i) => ({ v, i }))
    .filter(({ v }) => matches(v));
  const a = left === -1 ? current : states[left];
  const selectedRight = right === -2 ? (visible[0]?.i ?? -1) : right;
  const b = selectedRight === -1 ? current : states[selectedRight];
  const fields =
    a && b
      ? patchDiff(a, b).filter((key) => Object.hasOwn(revisionLabels, key))
      : [];
  const legacy = earlier.filter(matches);
  function filter() {
    setLeft(-1);
    setRight(-2);
  }
  return (
    <div className="min-w-0 space-y-3 [overflow-wrap:anywhere]">
      <h3 className="studio-heading">Versões anteriores</h3>
      {!!(versions.length + earlier.length) && (
        <>
          <label>
            Pesquisar por campo ou conteúdo
            <input
              type="search"
              value={term}
              onChange={(ev) => {
                search(ev.target.value);
                filter();
              }}
            />
          </label>
          {(cursor || scan) && (
            <button
              className="world-shortcut"
              type="button"
              onClick={() => scanAll(!scan)}
            >
              {scan ? "Parar busca" : "Pesquisar em todo o histórico"}
            </button>
          )}
          <details>
            <summary>Última alteração por campo nas versões carregadas</summary>
            {Object.entries(revisionLabels).map(([k, label]) => {
              const v = versions.find((v) => Object.hasOwn(v.patch, k));
              return v ? (
                <p key={k}>
                  {label} · {authorName(v)} ·{" "}
                  {new Date(v.time).toLocaleString("pt-BR")}
                </p>
              ) : null;
            })}
          </details>
          <div className="grid gap-2 sm:grid-cols-2">
            <label>
              Autor
              <input
                className="input-dark min-h-11 w-full"
                value={author}
                placeholder="Todos os autores"
                onChange={(e) => {
                  setAuthor(e.target.value);
                  filter();
                }}
              />
            </label>
            <label>
              Data
              <input
                type="date"
                className="input-dark min-h-11 w-full"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  filter();
                }}
              />
            </label>
          </div>
          <p className="text-xs">
            {visible.length} de {versions.length} alterações carregadas
          </p>
          {!!visible.length && (
            <>
              <div className="grid gap-2 sm:grid-cols-2">
                {[left, selectedRight].map((index, i) => (
                  <label className="min-w-0" key={i}>
                    {i ? "Comparar com" : "Versão de referência"}
                    <select
                      className="input-dark min-h-11 w-full"
                      value={index}
                      onChange={(e) =>
                        (i ? setRight : setLeft)(Number(e.target.value))
                      }
                    >
                      <option value={-1}>Em edição</option>
                      {visible.map(({ v, i }) => (
                        <option value={i} key={i}>
                          Antes de {label(v)}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
              {a && b && fields.length === 0 && (
                <p>
                  {left === selectedRight
                    ? "Escolha outra versão para comparar."
                    : "Não há diferenças entre as versões."}
                </p>
              )}
              {fields.map((key) => (
                <details key={key}>
                  <summary className="min-h-11 cursor-pointer py-2 font-semibold">
                    {revisionLabels[key]}
                  </summary>
                  {(typeof a[key] === "string" && typeof b[key] === "string"
                    ? paragraphChanges(String(a[key]), String(b[key]))
                    : [{ index: -1, before: show(a[key]), after: show(b[key]) }]
                  ).map(({ index, before, after }) => (
                    <div className="my-2" key={index}>
                      {index >= 0 && <strong>Parágrafo {index + 1}</strong>}
                      <div className="grid gap-2 sm:grid-cols-2">
                        {[before, after].map((text, i) => (
                          <div
                            className="min-w-0 border-l-2 border-[var(--border)] pl-2"
                            key={i}
                          >
                            <strong>{i ? "Comparação" : "Referência"}</strong>
                            <p className="whitespace-pre-wrap">{text || "—"}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                  <div className="flex flex-wrap gap-2">
                    {[a, b].map(
                      (snapshot, i) =>
                        snapshot !== current &&
                        snapshot[key] !== undefined && (
                          <button
                            key={i}
                            type="button"
                            className="world-shortcut"
                            onClick={() => {
                              if (
                                key === "gallery" &&
                                !window.confirm(
                                  "Substituir a galeria em edição? Revise antes de salvar.",
                                )
                              )
                                return;
                              restore({ [key]: snapshot[key] });
                            }}
                          >
                            Usar {i ? "comparação" : "referência"} neste campo
                          </button>
                        ),
                    )}
                  </div>
                </details>
              ))}
            </>
          )}
          <details>
            <summary className="min-h-11 cursor-pointer py-2">
              Lixeira das versões carregadas ·{" "}
              {trash.images.length + trash.blocks.length}
            </summary>
            <p className="text-xs">
              A recuperação altera o rascunho. Confira o que ficará público
              antes de salvar.
            </p>
            {trash.images.map((image) => (
              <div className="my-3" key={image.id}>
                <p>{image.caption || image.url}</p>
                <button
                  className="world-shortcut"
                  type="button"
                  disabled={(current.gallery?.length ?? 0) >= 12}
                  onClick={() =>
                    restore({ gallery: [...(current.gallery ?? []), image] })
                  }
                >
                  Recuperar imagem na galeria
                </button>
              </div>
            ))}
            {trash.blocks.map(({ key, text }, i) => {
              const next = [current[key], text].filter(Boolean).join("\n\n");
              const limit = ["publicBio", "description", "philosophy"].includes(
                key,
              )
                ? 25000
                : key === "rules"
                  ? 3000
                  : 5000;
              return (
                <details key={i}>
                  <summary className="min-h-11 cursor-pointer py-2">
                    {revisionLabels[key]} · {text.slice(0, 80)}
                  </summary>
                  <p className="whitespace-pre-wrap">{text}</p>
                  <button
                    className="world-shortcut"
                    type="button"
                    disabled={next.length > limit}
                    onClick={() => restore({ [key]: next })}
                  >
                    {next.length > limit
                      ? "Sem espaço nesta seção"
                      : "Adicionar bloco ao fim da seção"}
                  </button>
                </details>
              );
            })}
          </details>
          {visible.map(({ v, i }) => (
            <Revision key={i} version={v} current={current} restore={restore} />
          ))}
          {legacy.map((v, i) => (
            <Revision
              key={"local" + i}
              version={v}
              current={current}
              restore={restore}
            />
          ))}
        </>
      )}
      {loading ? (
        <p role="status">Carregando versões…</p>
      ) : error ? (
        <p role="alert">
          {error}{" "}
          <button
            className="world-shortcut"
            type="button"
            onClick={() => setRequest({ ...request })}
          >
            Tentar novamente
          </button>
        </p>
      ) : cursor ? (
        <button
          type="button"
          className="world-shortcut"
          onClick={() => setRequest({ after: cursor })}
        >
          Carregar versões anteriores
        </button>
      ) : !versions.length && !earlier.length ? (
        <p>Nenhuma versão anterior.</p>
      ) : null}
    </div>
  );
}
