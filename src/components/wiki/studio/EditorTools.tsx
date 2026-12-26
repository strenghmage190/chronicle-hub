import { useEffect, useRef, useState, type RefObject } from "react";
import { mentionDraft, type WikiMentionTarget } from "@/lib/wiki/mentions";
import {
  paragraphChanges,
  brokenMentions,
  readingStats,
  searchText,
} from "@/lib/wiki/narrative";
import { NarrativeFields } from "./blocks/NarrativeFields";

const control = "min-h-11 px-2 hover:underline disabled:opacity-50";

export function EditorTools({
  value,
  targets,
  maxLength,
  change,
  editor,
}: {
  value: string;
  targets: WikiMentionTarget[];
  maxLength: number;
  change: (text: string) => void;
  editor: RefObject<HTMLDivElement | null>;
}) {
  const [query, setQuery] = useState("");
  const [replacement, setReplacement] = useState("");
  const [index, setIndex] = useState(0);
  const [error, setError] = useState("");
  const [versions, setVersions] = useState([value]);
  const latest = useRef(value);
  const draft = mentionDraft(value, targets);
  const { words, minutes } = readingStats(draft.text);
  const issues = brokenMentions(value, targets);
  const hits = searchText(draft, query);
  const current = hits.length ? index % hits.length : 0;
  const [history, setHistory] = useState(false);
  const upload = useRef<HTMLInputElement>(null);

  useEffect(() => {
    latest.current = value;
    const timer = setTimeout(
      () =>
        setVersions((previous) =>
          previous.at(-1) === value
            ? previous
            : [...previous.slice(-19), value],
        ),
      1000,
    );
    return () => clearTimeout(timer);
  }, [value]);

  function find(next: number) {
    const field = editor.current?.querySelector("textarea");
    if (!field || !hits.length) return;
    const i = next % hits.length;
    setIndex(i);
    field.focus();
    field.setSelectionRange(hits[i], hits[i] + query.length);
  }
  function exportFile() {
    const url = URL.createObjectURL(
      new Blob([value], { type: "text/markdown;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "narrativa.md";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function importFile(file: File) {
    setError("");
    if (file.size > 4 * maxLength) {
      setError("O arquivo ultrapassa o limite da seção.");
      return;
    }
    try {
      const content = (await file.text()).replace(/\r\n?/g, "\n");
      if (!upload.current || !content) return;
      if (content.includes("\0")) {
        setError("Escolha um arquivo Markdown em UTF-8.");
        return;
      }
      change(latest.current + (latest.current ? "\n\n" : "") + content);
    } catch {
      setError("Não foi possível ler o arquivo.");
    }
  }
  const snapshots = versions.at(-1) === value ? versions : [...versions, value];
  return (
    <>
      {issues.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 font-sans text-xs">
          Menções sem destino · {issues.length}
          {issues.slice(0, 8).map(({ label, start }) => (
            <button
              key={start}
              type="button"
              className="min-h-11 min-w-11 underline decoration-wavy underline-offset-4 [overflow-wrap:anywhere]"
              onClick={() => {
                const field = editor.current?.querySelector("textarea");
                field?.focus();
                field?.setSelectionRange(start, start + label.length);
              }}
            >
              <mark>{label}</mark>
            </button>
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-x-2 font-sans text-xs text-[var(--text-secondary)]">
        <span className="mr-auto font-mono-num">
          {words} {words === 1 ? "palavra" : "palavras"} · {minutes} min
        </span>
        <details className="min-w-0 open:w-full">
          <summary className="min-h-11 cursor-pointer py-3">
            Localizar e substituir
          </summary>
          <div className="flex flex-wrap items-center gap-2">
            <input
              className="input-dark min-h-11 w-36 px-2"
              aria-label="Localizar"
              placeholder="Localizar"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setIndex(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  find(current);
                }
              }}
            />
            <input
              className="input-dark min-h-11 w-36 px-2"
              aria-label="Substituir por"
              placeholder="Substituir por"
              maxLength={maxLength}
              value={replacement}
              onChange={(e) => setReplacement(e.target.value)}
            />
            <span role="status">
              {hits.length ? current + 1 : 0} de {hits.length}
            </span>
            <button
              type="button"
              className={control}
              disabled={!hits.length}
              onClick={() => find(current)}
            >
              Localizar
            </button>
            <button
              type="button"
              className={control}
              disabled={!hits.length}
              onClick={() => find(current + 1)}
            >
              Próximo
            </button>
            <button
              type="button"
              className={control}
              disabled={!hits.length}
              onClick={() =>
                change(
                  draft.replace(
                    hits[current],
                    hits[current] + query.length,
                    replacement,
                  ),
                )
              }
            >
              Substituir
            </button>
          </div>
        </details>
        <details className="min-w-0 open:w-full">
          <summary className="min-h-11 cursor-pointer py-3">Markdown</summary>
          <button
            type="button"
            className={control}
            onClick={() => upload.current?.click()}
          >
            Importar .md ao fim da seção
          </button>
          <input
            type="file"
            className="hidden"
            ref={upload}
            accept=".md,.markdown,text/markdown"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void importFile(file);
            }}
          />
          <button type="button" className={control} onClick={exportFile}>
            Exportar .md
          </button>
          {error && <p role="alert">{error}</p>}
        </details>
        <details
          className="min-w-0 open:w-full"
          onToggle={(e) => setHistory(e.currentTarget.open)}
        >
          <summary className="min-h-11 cursor-pointer py-3">
            Histórico desta edição
          </summary>
          {history && (
            <div className="chronicle-scroll max-h-64 space-y-3 overflow-y-auto [overflow-wrap:anywhere]">
              {snapshots.length === 1 && (
                <p>Ainda não há alterações nesta seção.</p>
              )}
              {snapshots
                .slice(1)
                .map((next, i) => (
                  <div key={i}>
                    {paragraphChanges(snapshots[i], next).map(
                      ({ index, before, after }) => (
                        <div key={index}>
                          <strong>Parágrafo {index + 1}</strong>
                          {before && (
                            <del className="block">
                              {mentionDraft(before, targets).text}
                            </del>
                          )}
                          {after && (
                            <ins className="block">
                              {mentionDraft(after, targets).text}
                            </ins>
                          )}
                        </div>
                      ),
                    )}
                    <button
                      type="button"
                      className={control}
                      onClick={() => change(snapshots[i])}
                    >
                      Restaurar seção antes desta mudança
                    </button>
                  </div>
                ))
                .reverse()}
            </div>
          )}
        </details>
      </div>
      <NarrativeFields text={value} targets={targets} change={change} />
    </>
  );
}
