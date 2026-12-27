"use client";

import { EyeOff, Lock, Save } from "lucide-react";
import { useEffect, useState, useMemo, useRef, useSyncExternalStore } from "react";
import { createPatchQueue } from "./characterSaveQueue";
import { attachTabHideFlush } from "@/lib/firebase/optimisticWrite";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { saveStorytellerSecret, subscribeStorytellerSecret } from "@/lib/firebase/characters";
import type { SecretEntityType } from "@/lib/v5/types";

interface SecretNotesPanelProps {
  campaignId: string;
  entityType: SecretEntityType;
  entityId: string;
  entityTitle?: string;
  onDirtyChange?: (dirty:boolean)=>void;
}

export function SecretNotesPanel(props: SecretNotesPanelProps) {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <ScopedNotes
      key={JSON.stringify([user.uid, props.campaignId, props.entityType, props.entityId])}
      {...props}
      uid={user.uid}
    />
  );
}

function ScopedNotes({
  campaignId,
  entityType,
  entityId,
  entityTitle,
  onDirtyChange,
  uid,
}: SecretNotesPanelProps & { uid: string }) {
  const { pushToast } = useToast();
  const [manual, setManual] = useState<string>();
  const [saved, setSaved] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const automatic = entityType === "character" || entityType === "group";
  const queue = useMemo(
    () =>
      createPatchQueue(
        async ({ content }: { content: string }) => {
          try {
            await saveStorytellerSecret({ campaignId, entityType, entityId, content, updatedBy: uid });
          } catch (err) {
            pushToast({
              title: "Erro ao salvar segredos",
              description: formatFirebaseError(err),
              variant: "error",
            });
            throw err;
          }
        },
        (_, next) => next,
      ),
    [campaignId, entityType, entityId, uid, pushToast],
  );
  useSyncExternalStore(queue.subscribe, queue.getVersion, queue.getVersion);
  const pending = queue.getPatch().content;
  const dirty = manual !== undefined || pending !== undefined;
  useEffect(() => {
    onDirtyChange?.(dirty);
    return () => onDirtyChange?.(false);
  }, [dirty, onDirtyChange]);
  useEffect(() => {
    setLoading(true);
    setError("");
    return subscribeStorytellerSecret(
      campaignId,
      entityType,
      entityId,
      (secret) => {
        setSaved(secret?.content ?? "");
        setLoading(false);
      },
      (err) => {
        queue.discard();
        setManual(undefined);
        setSaved("");
        setError(formatFirebaseError(err));
        setLoading(false);
      },
    );
  }, [campaignId, entityType, entityId, queue, retry]);
  useEffect(() => {
    if (!automatic) return;
    const flush = () => {
      clearTimeout(timer.current);
      void queue.flush();
    };
    const detach = attachTabHideFlush(flush);
    return () => {
      detach();
      flush();
    };
  }, [queue, automatic]);
  if (error)
    return (
      <div role="alert">
        {error} <button onClick={() => setRetry((n) => n + 1)}>Tentar novamente</button>
      </div>
    );
  return (
    <SecretNotesView
      entityTitle={entityTitle}
      content={manual ?? pending ?? saved}
      loading={loading}
      saving={queue.getState() === "saving"}
      isDirty={dirty}
      onChange={(content) => {
        if (!automatic) {
          setManual(content);
          return;
        }
        queue.add({ content });
        if (automatic) {
          clearTimeout(timer.current);
          timer.current = setTimeout(() => void queue.flush(), 450);
        }
      }}
      onSave={() => {
        if (manual !== undefined) {
          queue.add({ content: manual });
          setManual(undefined);
        }
        void queue.flush();
      }}
    />
  );
}

export function SecretNotesView({
  entityTitle,
  content,
  loading = false,
  saving = false,
  isDirty,
  onChange,
  onSave,
}: {
  entityTitle?: string;
  content: string;
  loading?: boolean;
  saving?: boolean;
  isDirty: boolean;
  onChange: (content: string) => void;
  onSave: () => void;
}) {
  return (
    <div className="space-y-3 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Lock className="h-4 w-4 text-[var(--accent-muted)]" />
          <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
            Segredos do Mestre {entityTitle ? `— ${entityTitle}` : ""}
          </h3>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent-muted)]">
          <EyeOff className="h-3 w-3" />
          Invisível para jogadores
        </span>
      </div>

      {loading ? (
        <div className="h-32 animate-pulse rounded-xl bg-[var(--bg-surface-elevated)]" />
      ) : (
        <>
          <textarea
            rows={6}
            value={content}
            aria-label="Segredos do Mestre"
            onChange={(e) => onChange(e.target.value)}
            maxLength={20000}
            placeholder="Escreva tramas ocultas, ganchos de história, segredos de linhagem ou anotações privadas apenas para o Mestre..."
            className="w-full rounded-xl border input-dark p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-[var(--text-muted)]">
              {saving ? "Salvando…" : isDirty ? "Alterações não salvas" : "Sincronizado"}
            </span>
            <button
              type="button"
              disabled={saving || !isDirty}
              onClick={onSave}
              className="inline-flex items-center gap-2 rounded-xl btn-accent px-4 py-2 text-xs font-semibold transition"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? "Salvando..." : "Salvar Segredo"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
