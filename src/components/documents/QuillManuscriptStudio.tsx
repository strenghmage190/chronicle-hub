"use client";

import {
  BookOpen,
  Box,
  Feather,
  Music,
  Play,
  Plus,
  Save,
  Sparkles,
  Volume2,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { BookCover3DMockup } from "@/components/shared/BookCover3DMockup";
import { Model3DViewer } from "@/components/shared/Model3DViewer";
import { useToast } from "@/components/ui/ToastProvider";
import { ambientEngine } from "@/lib/audio/ambientEngine";
import { buildQuillStats, parseQuillDocument } from "@/lib/documents/quillBlocks";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { createCampaignDocument, updateCampaignDocument } from "@/lib/firebase/documents";
import { cn } from "@/lib/utils";
import type { DiscoveredDocument } from "@/lib/v5/types";

interface QuillManuscriptStudioProps {
  documents: DiscoveredDocument[];
  isStoryteller: boolean;
}

export function QuillManuscriptStudio({
  documents,
  isStoryteller,
}: QuillManuscriptStudioProps) {
  const { campaign, member } = useCampaign();
  const { user } = useAuth();
  const { pushToast } = useToast();

  const [selectedDocId, setSelectedDocId] = useState<string>(documents[0]?.id ?? "");
  const selectedDoc = useMemo(
    () => documents.find((d) => d.id === selectedDocId) ?? documents[0] ?? null,
    [documents, selectedDocId]
  );

  const [mode, setMode] = useState<"read" | "write">("read");
  const [paperMode, setPaperMode] = useState<"dark" | "paper">("dark");
  const [titleDraft, setTitleDraft] = useState(selectedDoc?.title ?? "Novo Manuscrito");
  const [bodyDraft, setBodyDraft] = useState(selectedDoc?.description ?? "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (selectedDoc) {
      setTitleDraft(selectedDoc.title);
      setBodyDraft(selectedDoc.description);
    }
  }, [selectedDoc?.id, selectedDoc?.title, selectedDoc?.description]);

  const blocks = useMemo(() => parseQuillDocument(bodyDraft), [bodyDraft]);
  const stats = useMemo(() => buildQuillStats(bodyDraft), [bodyDraft]);

  const insertSnippet = (snippet: string) => {
    setBodyDraft((prev) => (prev ? `${prev.trimEnd()}\n\n${snippet}` : snippet));
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      if (selectedDoc) {
        await updateCampaignDocument(campaign.id, selectedDoc.id, {
          title: titleDraft.trim() || selectedDoc.title,
          description: bodyDraft,
        });
        pushToast({ title: "Manuscrito salvo", variant: "success" });
      } else {
        const newId = await createCampaignDocument(campaign.id, {
          title: titleDraft.trim() || "Manuscrito da Crônica",
          description: bodyDraft,
          imageUrl: null,
          tags: ["quill"],
          isVisible: isStoryteller ? true : true,
          source: "hub",
          sourceCardId: null,
          submittedBy: user.uid,
          submittedByName: member?.displayName ?? "Membro",
        });
        setSelectedDocId(newId);
        pushToast({ title: "Novo manuscrito criado", variant: "success" });
      }
    } catch (err) {
      pushToast({
        title: "Erro ao salvar manuscrito",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCreateBlank = () => {
    setSelectedDocId("");
    setTitleDraft("Novo Capítulo / Manuscrito");
    setBodyDraft(
      "# Título do Manuscrito\n\nEscreva a narrativa aqui.\n\n[audio: https://exemplo.com/trilha.mp3 | Trilha da Cena]\n[sfx: /audio/sino.mp3 | Badalada]\n[3d: /models/artefato.glb | Relíquia]"
    );
    setMode("write");
  };

  return (
    <section className="space-y-4" aria-label="Estúdio Editorial Quill">
      {/* Barra superior do Estúdio */}
      <div className="vvd-surface flex flex-wrap items-center justify-between gap-2 rounded-[var(--vvd-radius)] border border-[var(--vvd-border)] bg-[var(--vvd-surface)] p-3">
        <div className="flex flex-wrap items-center gap-2">
          <Feather className="h-4 w-4 shrink-0" />
          <select
            aria-label="Selecionar manuscrito"
            value={selectedDoc?.id ?? ""}
            onChange={(e) => setSelectedDocId(e.target.value)}
            className="max-w-[230px] rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
          >
            {documents.length === 0 ? (
              <option value="">Sem documentos ainda</option>
            ) : (
              documents.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title}
                </option>
              ))
            )}
          </select>
          <button
            type="button"
            onClick={handleCreateBlank}
            className="btn-ghost-glass inline-flex min-h-11 items-center gap-1 rounded-[var(--radius-control)] px-2.5 text-xs font-medium"
          >
            <Plus className="h-3.5 w-3.5" />
            Novo
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPaperMode((p) => (p === "dark" ? "paper" : "dark"))}
            className="btn-ghost-glass inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 text-xs font-medium"
          >
            {paperMode === "paper" ? "Folha Clara" : "Folha Noturna"}
          </button>

          <div className="flex rounded-[var(--radius-control)] border border-[var(--vvd-border-subtle)] p-0.5">
            <button
              type="button"
              onClick={() => setMode("read")}
              className={cn(
                "inline-flex min-h-11 items-center gap-1 rounded px-2.5 text-xs font-semibold",
                mode === "read"
                  ? "bg-[var(--vvd-accent)] text-[var(--vvd-accent-ink)]"
                  : "text-[var(--text-muted)]"
              )}
            >
              <BookOpen className="h-3.5 w-3.5" />
              Leitura
            </button>
            <button
              type="button"
              onClick={() => setMode("write")}
              className={cn(
                "inline-flex min-h-11 items-center gap-1 rounded px-2.5 text-xs font-semibold",
                mode === "write"
                  ? "bg-[var(--vvd-accent)] text-[var(--vvd-accent-ink)]"
                  : "text-[var(--text-muted)]"
              )}
            >
              <Feather className="h-3.5 w-3.5" />
              Escrita
            </button>
          </div>

          {mode === "write" ? (
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave()}
              className="btn-accent inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] px-3 text-xs font-semibold"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? "Salvando..." : "Salvar"}
            </button>
          ) : null}
        </div>
      </div>

      {/* Área principal: Folha Quill + Mockup 3D & Métricas */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_250px]">
        <div
          className="vvd-quill-sheet min-w-0 p-4 sm:p-7"
          data-paper-mode={paperMode}
        >
          {mode === "write" ? (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5 border-b border-current/15 pb-3">
                <button
                  type="button"
                  onClick={() =>
                    insertSnippet("[audio: https://exemplo.com/trilha.mp3 | Trilha Ambiente]")
                  }
                  className="vvd-quill-field inline-flex min-h-11 items-center gap-1 rounded-[var(--radius-control)] px-2.5 text-[11px] font-semibold"
                >
                  <Music className="h-3.5 w-3.5" />+ Trilha
                </button>
                <button
                  type="button"
                  onClick={() =>
                    insertSnippet("[sfx: /audio/efeito.mp3 | Efeito Sonoro]")
                  }
                  className="vvd-quill-field inline-flex min-h-11 items-center gap-1 rounded-[var(--radius-control)] px-2.5 text-[11px] font-semibold"
                >
                  <Volume2 className="h-3.5 w-3.5" />+ SFX
                </button>
                <button
                  type="button"
                  onClick={() =>
                    insertSnippet("[3d: https://cdn.exemplo.com/artefato.glb | Artefato 3D]")
                  }
                  className="vvd-quill-field inline-flex min-h-11 items-center gap-1 rounded-[var(--radius-control)] px-2.5 text-[11px] font-semibold"
                >
                  <Box className="h-3.5 w-3.5" />+ Modelo 3D
                </button>
              </div>

              <input
                type="text"
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                placeholder="Título do manuscrito"
                className="vvd-quill-field min-h-11 w-full rounded-[var(--radius-control)] px-3 py-2 font-display text-lg font-bold"
              />

              <textarea
                rows={16}
                value={bodyDraft}
                onChange={(e) => setBodyDraft(e.target.value)}
                placeholder="Escreva em Markdown simples ou use [audio: ...], [sfx: ...] e [3d: ...]"
                className="vvd-quill-field w-full rounded-[var(--radius-control)] p-3 text-base leading-relaxed sm:text-sm"
              />
            </div>
          ) : (
            <article className="rpg-prose mx-auto max-w-2xl space-y-4 [overflow-wrap:anywhere]">
              <header className="border-b border-current/15 pb-3">
                <h2 className="font-display text-2xl font-bold">{titleDraft}</h2>
              </header>

              {blocks.length === 0 ? (
                <p className="text-sm opacity-70">
                  Este manuscrito ainda está em branco. Alterne para Escrita para redigir.
                </p>
              ) : (
                blocks.map((block, idx) => {
                  if (block.kind === "heading") {
                    return (
                      <h3 key={idx} className="pt-2 font-display text-lg font-bold">
                        {block.text}
                      </h3>
                    );
                  }
                  if (block.kind === "audio") {
                    return (
                      <div
                        key={idx}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--vvd-accent)]/45 bg-[var(--vvd-accent-soft)] px-3 py-2.5 text-xs"
                      >
                        <span className="inline-flex items-center gap-2 font-semibold">
                          <Music className="h-4 w-4 shrink-0" />
                          {block.label}
                        </span>
                        <button
                          type="button"
                          onClick={() => void ambientEngine.playAmbient(block.url, block.label)}
                          className="btn-accent inline-flex min-h-11 items-center gap-1 rounded px-3 text-[11px] font-semibold"
                        >
                          <Play className="h-3 w-3" />
                          Tocar Trilha
                        </button>
                      </div>
                    );
                  }
                  if (block.kind === "sfx") {
                    return (
                      <div
                        key={idx}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-current/20 bg-black/10 px-3 py-2 text-xs"
                      >
                        <span className="inline-flex items-center gap-2 font-medium">
                          <Sparkles className="h-3.5 w-3.5 text-[var(--vvd-accent)]" />
                          SFX: {block.label}
                        </span>
                        <button
                          type="button"
                          onClick={() => void ambientEngine.playSfx(block.url)}
                          className="vvd-quill-field inline-flex min-h-11 items-center gap-1 rounded-[var(--radius-control)] px-2.5 text-[11px] font-semibold"
                        >
                          <Volume2 className="h-3 w-3" />
                          Disparar
                        </button>
                      </div>
                    );
                  }
                  if (block.kind === "model3d") {
                    return <Model3DViewer key={idx} url={block.url} label={block.label} />;
                  }
                  return (
                    <p key={idx} className="text-sm leading-7 opacity-95">
                      {block.text}
                    </p>
                  );
                })
              )}
            </article>
          )}
        </div>

        <aside className="space-y-4">
          <div className="vvd-surface rounded-[var(--vvd-radius)] border border-[var(--vvd-border)] bg-[var(--vvd-surface)] p-4">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              Edição da Crônica
            </p>
            <BookCover3DMockup
              campaignName={campaign.name}
              system={campaign.system}
              cover={campaign.journalCover}
              compact
            />
          </div>

          <div className="vvd-surface space-y-2 rounded-[var(--vvd-radius)] border border-[var(--vvd-border)] bg-[var(--vvd-surface)] p-4 text-xs">
            <p className="font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              Métricas do Manuscrito
            </p>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Palavras</span>
              <span className="font-semibold text-[var(--text-primary)]">{stats.words}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Leitura estimada</span>
              <span className="font-semibold text-[var(--text-primary)]">
                ~{stats.readingMinutes} min
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Gatilhos áudio / SFX</span>
              <span className="font-semibold text-[var(--text-primary)]">
                {stats.audioTriggers} / {stats.sfxTriggers}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Artefatos 3D</span>
              <span className="font-semibold text-[var(--text-primary)]">{stats.models3d}</span>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
