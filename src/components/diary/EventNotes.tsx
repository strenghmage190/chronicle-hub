import { useState } from "react";
import { commentOnEvent, updateTimelineEvent } from "@/lib/firebase/timeline";
import type { TimelineEvent } from "@/lib/v5/types";

export function EventNotes({
  event,
  campaignId,
  editable,
}: {
  event: TimelineEvent;
  campaignId: string;
  editable: boolean;
}) {
  const [mode, setMode] = useState<"comment" | "edit" | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const comments = Array.isArray(event.comments) ? event.comments.filter((c) => typeof c === "string") : [];
  return (
    <div className="space-y-2 text-xs">
      {event.tags && (
        <p className="flex flex-wrap gap-2">
          {event.tags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean)
            .map((tag, i) => (
              <span key={i} className="rounded bg-[var(--vvd-accent-soft)] px-2 py-1">
                #{tag}
              </span>
            ))}
        </p>
      )}
      {comments.map((text, i) => (
        <p key={i} className="whitespace-pre-wrap border-l-2 border-[var(--vvd-accent)] pl-2">
          {text}
        </p>
      ))}
      {editable &&
        (mode ? (
          <form
            className="space-y-2"
            onSubmit={async (e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              const text = String(data.get("text")).trim();
              const title = String(data.get("title") ?? "").trim();
              if (busy || (mode === "edit" ? !title : !text)) return;
              setBusy(true);
              setError(false);
              try {
                if (mode === "edit")
                  await updateTimelineEvent(campaignId, event.id, { title, summary: text });
                else await commentOnEvent(campaignId, event.id, text);
                setMode(null);
              } catch {
                setError(true);
              } finally {
                setBusy(false);
              }
            }}
          >
            {mode === "edit" && (
              <input
                className="input-dark w-full"
                aria-label="Título"
                name="title"
                required
                maxLength={160}
                defaultValue={event.title}
              />
            )}
            <textarea
              className="input-dark w-full"
              name="text"
              aria-label={mode === "edit" ? "Descrição" : "Comentário"}
              required={mode === "comment"}
              maxLength={mode === "edit" ? 10000 : 1000}
              defaultValue={mode === "edit" ? event.summary : ""}
            />
            {error && <p role="alert">Falha ao salvar. Tente novamente.</p>}
            <button disabled={busy} className="btn-ghost-glass min-h-11 px-3">
              Salvar
            </button>
            <button disabled={busy} type="button" className="min-h-11 px-3" onClick={() => setMode(null)}>
              Cancelar
            </button>
          </form>
        ) : (
          <div className="flex gap-4">
            <button type="button" className="min-h-11 underline" onClick={() => setMode("edit")}>
              Edição rápida
            </button>
            <button
              type="button"
              className="min-h-11 underline"
              disabled={comments.length >= 100}
              onClick={() => setMode("comment")}
            >
              Comentar
            </button>
          </div>
        ))}
    </div>
  );
}
