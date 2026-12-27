import { useState } from "react";
import { commentOnEvent } from "@/lib/firebase/timeline";
import type { CampaignMember, TimelineEvent } from "@/lib/v5/types";

export function EventNotes({
  event,
  campaignId,
  member,
  editable,
  onEdit,
}: {
  event: TimelineEvent;
  campaignId: string;
  member: CampaignMember;
  editable: boolean;
  onEdit: (title: string, summary: string) => Promise<void>;
}) {
  const [mode, setMode] = useState<"comment" | "edit" | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [reply, setReply] = useState<number | null>(null);
  const comments = Array.isArray(event.comments) ? event.comments : [];
  const body = (entry: (typeof comments)[number]) =>
    typeof entry === "string" ? entry : String(entry?.text ?? "");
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
      {event.repeat && event.repeat !== "none" && (
        <p>Repete {event.repeat === "monthly" ? "todo mês" : "todo ano"} · editar altera a série inteira.</p>
      )}
      {comments.map((entry, i) => (
        <div key={i} className="chrono-comment">
          {entry && typeof entry === "object" && (
            <>
              <strong>{String(entry.author ?? "")}</strong> ·{" "}
              {new Date(Number(entry.time)).toLocaleString("pt-BR", {
                dateStyle: "short",
                timeStyle: "short",
              })}
              {Number.isInteger(entry.reply) && entry.reply != null && entry.reply < i && (
                <blockquote>↳ {body(comments[entry.reply]).slice(0, 90)}</blockquote>
              )}
            </>
          )}
          <p className="whitespace-pre-wrap">{body(entry)}</p>
          {!mode && comments.length < 100 && (
            <button
              type="button"
              className="min-h-11 underline"
              onClick={() => {
                setReply(i);
                setMode("comment");
              }}
            >
              Responder
            </button>
          )}
        </div>
      ))}
      {mode ? (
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
              if (mode === "edit") await onEdit(title, text);
              else await commentOnEvent(campaignId, event.id, text, member, reply);
              setReply(null);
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
          {reply != null && <p>Respondendo a “{body(comments[reply]).slice(0, 90)}”</p>}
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
          <button
            disabled={busy}
            type="button"
            className="min-h-11 px-3"
            onClick={() => {
              setReply(null);
              setMode(null);
            }}
          >
            Cancelar
          </button>
        </form>
      ) : (
        <div className="flex gap-4">
          {editable && (
            <button type="button" className="min-h-11 underline" onClick={() => setMode("edit")}>
              Edição rápida
            </button>
          )}
          <button
            type="button"
            className="min-h-11 underline"
            disabled={comments.length >= 100}
            onClick={() => setMode("comment")}
          >
            Comentar
          </button>
        </div>
      )}
    </div>
  );
}
