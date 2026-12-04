"use client";

import { EyeOff, Lock, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import {
  saveStorytellerSecret,
  subscribeStorytellerSecret,
} from "@/lib/firebase/characters";
import type { SecretEntityType } from "@/lib/v5/types";

interface SecretNotesPanelProps {
  campaignId: string;
  entityType: SecretEntityType;
  entityId: string;
  entityTitle?: string;
}

export function SecretNotesPanel({
  campaignId,
  entityType,
  entityId,
  entityTitle,
}: SecretNotesPanelProps) {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const [content, setContent] = useState("");
  const [savedContent, setSavedContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLoading(true);
    const unsub = subscribeStorytellerSecret(
      campaignId,
      entityType,
      entityId,
      (secret) => {
        const next = secret?.content ?? "";
        setContent(next);
        setSavedContent(next);
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        pushToast({
          title: "Erro ao carregar segredos",
          description: formatFirebaseError(err),
          variant: "error",
        });
      }
    );
    return () => unsub();
  }, [campaignId, entityType, entityId, pushToast]);

  const isDirty = content !== savedContent;

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await saveStorytellerSecret({
        campaignId,
        entityType,
        entityId,
        content,
        updatedBy: user.uid,
      });
      setSavedContent(content);
      pushToast({
        title: "Segredos do Mestre salvos",
        variant: "success",
      });
    } catch (err) {
      pushToast({
        title: "Erro ao salvar segredos",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  return <SecretNotesView entityTitle={entityTitle} content={content} loading={loading}
    saving={saving} isDirty={isDirty} onChange={setContent} onSave={handleSave} />;
}

export function SecretNotesView({ entityTitle, content, loading = false, saving = false, isDirty, onChange, onSave }: {
  entityTitle?: string;
  content: string;
  loading?: boolean;
  saving?: boolean;
  isDirty: boolean;
  onChange: (content: string) => void;
  onSave: () => void;
}) {
  return (
    <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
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
        <div className="h-32 animate-pulse rounded-xl bg-zinc-900/70" />
      ) : (
        <>
          <textarea
            rows={6}
            value={content}
            aria-label="Segredos do Mestre"
            onChange={(e) => onChange(e.target.value)}
            maxLength={20000}
            placeholder="Escreva tramas ocultas, ganchos de história, segredos de linhagem ou anotações privadas apenas para o Mestre..."
            className="w-full rounded-xl border input-dark p-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-[var(--accent)] focus:outline-none"
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500">
              {isDirty ? "Alterações não salvas" : "Sincronizado"}
            </span>
            <button
              type="button"
              disabled={saving || !isDirty}
              onClick={onSave}
              className="inline-flex items-center gap-2 rounded-xl btn-accent px-4 py-2 text-xs font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50"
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
