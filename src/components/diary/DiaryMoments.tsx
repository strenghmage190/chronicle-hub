"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { Plus, Quote } from "lucide-react";
import { RpgPanel } from "@/components/rpg";
import { formatFirebaseError } from "@/lib/firebase/auth";
import {
  createSessionMoment,
  SESSION_MOMENT_PAGE_SIZE,
  SESSION_MOMENT_TEXT_LIMIT,
  subscribeSessionMoments,
} from "@/lib/firebase/diary";
import type { CampaignMember, SessionEntry, SessionMoment } from "@/lib/v5/types";

type MomentSession = Pick<SessionEntry, "id" | "sessionNumber" | "title">;

export function SessionMomentsView({
  session,
  moments,
  onPublish,
  onLoadMore,
  failure,
  onRetry,
}: {
  session: MomentSession;
  moments: SessionMoment[] | null;
  onPublish?: (text: string) => Promise<void>;
  onLoadMore?: () => void;
  failure?: string;
  onRetry?: () => void;
}) {
  const [text, setText] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState("");

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!onPublish || publishing || !text.trim()) return;
    setPublishing(true);
    setPublishError("");
    try {
      await onPublish(text);
      setText("");
    } catch (error) {
      setPublishError(formatFirebaseError(error));
    } finally {
      setPublishing(false);
    }
  }

  return (
    <div className="grid min-w-0 gap-4">
      {onPublish && (
        <RpgPanel className="p-4">
          <form onSubmit={publish} className="grid gap-3">
            <label className="grid gap-2 text-sm font-semibold">
              Registrar momento
              <textarea
                className="input-dark min-h-24 w-full rounded-[var(--radius-control)] px-3 py-2 font-sans text-base font-normal sm:text-sm"
                rows={3}
                placeholder="Uma frase ou lembrança marcante da sessão"
                value={text}
                onChange={(event) => setText(event.target.value)}
                maxLength={SESSION_MOMENT_TEXT_LIMIT}
                disabled={publishing}
                required
              />
            </label>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-num text-xs text-[var(--text-secondary)]">{text.length}/{SESSION_MOMENT_TEXT_LIMIT}</span>
              <button
                type="submit"
                className="btn-accent inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] px-3 text-xs font-semibold"
                disabled={publishing || !text.trim()}
              >
                <Plus className="size-4" aria-hidden="true" />
                {publishing ? "Publicando…" : "Publicar momento"}
              </button>
            </div>
            {publishError && <p role="alert" className="text-sm text-rose-300 [overflow-wrap:anywhere]">{publishError}</p>}
          </form>
        </RpgPanel>
      )}
      {failure ? (
        <div role="alert" className="grid gap-2 text-sm text-[var(--text-secondary)] [overflow-wrap:anywhere]">
          <p>Erro ao carregar momentos. {failure}</p>
          {onRetry && <button type="button" className="btn-ghost-glass min-h-11 justify-self-start rounded-[var(--radius-control)] px-3" onClick={onRetry}>Tentar novamente</button>}
        </div>
      ) : moments === null ? (
        <p role="status" className="text-sm text-[var(--text-secondary)]">Carregando momentos…</p>
      ) : moments.length === 0 ? (
        <p className="rounded-[var(--radius-card)] border border-dashed border-[var(--border)] p-4 text-sm text-[var(--text-secondary)]">
          Nenhum momento registrado nesta sessão.
        </p>
      ) : (
        <ul className="grid min-w-0 gap-3">
          {moments.map((moment) => (
            <li key={moment.id} className="min-w-0">
              <RpgPanel className="relative p-4">
                <Quote className="pointer-events-none absolute top-1 left-2 size-14 text-[var(--accent-muted)] opacity-10" aria-hidden="true" />
                <figure className="relative grid min-w-0 gap-2 border-l-2 border-[var(--accent)] pl-4">
                  <blockquote className="font-[family-name:var(--font-prose)] text-base leading-relaxed italic whitespace-pre-wrap text-[var(--text-primary)] [overflow-wrap:anywhere]">
                    {moment.text}
                  </blockquote>
                  <figcaption className="flex min-w-0 flex-wrap gap-x-2 gap-y-1 text-xs text-[var(--text-secondary)] [overflow-wrap:anywhere]">
                    <span className="font-semibold">{moment.authorName}</span>
                    <span>Sessão {session.sessionNumber} · {session.title}</span>
                  </figcaption>
                </figure>
              </RpgPanel>
            </li>
          ))}
        </ul>
      )}
      {onLoadMore && (
        <button type="button" className="btn-ghost-glass min-h-11 justify-self-start rounded-[var(--radius-control)] px-3 text-xs" onClick={onLoadMore}>
          Carregar momentos anteriores
        </button>
      )}
    </div>
  );
}

function SessionMoments({
  campaignId,
  session,
  member,
  archived,
}: {
  campaignId: string;
  session: MomentSession;
  member: CampaignMember;
  archived?: boolean;
}) {
  const [moments, setMoments] = useState<SessionMoment[] | null>(null);
  const [limit, setLimit] = useState(SESSION_MOMENT_PAGE_SIZE);
  const [failure, setFailure] = useState("");
  const [retry, setRetry] = useState(0);
  useEffect(
    () => subscribeSessionMoments(campaignId, session.id, limit, setMoments, (error) => {
      setMoments([]);
      setFailure(formatFirebaseError(error));
    }),
    [campaignId, session.id, limit, retry],
  );

  return (
    <SessionMomentsView
      session={session}
      moments={moments}
      failure={failure}
      onRetry={() => {
        setFailure("");
        setMoments(null);
        setRetry((value) => value + 1);
      }}
      onPublish={archived ? undefined : (text) => createSessionMoment(campaignId, session.id, {
        text, authorUid: member.uid, authorName: member.displayName,
      })}
      onLoadMore={moments?.length === limit ? () => setLimit((value) => value + SESSION_MOMENT_PAGE_SIZE) : undefined}
    />
  );
}

export function DiaryMoments({ campaignId, sessions, loading, member, archived }: {
  campaignId: string;
  sessions: SessionEntry[];
  loading: boolean;
  member: CampaignMember;
  archived?: boolean;
}) {
  const [sessionId, setSessionId] = useState("");
  const selectId = useId();
  const published = sessions.filter((session) => session.isPublished);
  const session = published.find(({ id }) => id === sessionId) ?? published[0];
  if (loading) return <p role="status" className="text-sm text-[var(--text-secondary)]">Carregando sessões…</p>;

  return (
    <div className="grid min-w-0 gap-4">
      <h1 className="font-display text-2xl font-semibold">Mural de Momentos</h1>
      {session ? (
        <>
          <div className="grid min-w-0 max-w-md gap-2">
            <label htmlFor={selectId} className="text-sm font-semibold">Sessão</label>
            <select
              id={selectId}
              className="input-dark min-h-11 min-w-0 w-full rounded-[var(--radius-control)] px-3 text-sm"
              value={session.id}
              onChange={(event) => setSessionId(event.target.value)}
            >
              {published.map((item) => <option key={item.id} value={item.id}>Sessão {item.sessionNumber} · {item.title}</option>)}
            </select>
          </div>
          <SessionMoments key={`${campaignId}/${session.id}`} campaignId={campaignId} session={session} member={member} archived={archived} />
        </>
      ) : (
        <p className="rounded-[var(--radius-card)] border border-dashed border-[var(--border)] p-4 text-sm text-[var(--text-secondary)]">
          Os momentos ficam disponíveis quando houver uma sessão publicada no Diário.
        </p>
      )}
    </div>
  );
}
