"use client";

import {
  AtSign,
  Bold,
  BookOpen,
  Box,
  Building2,
  Feather,
  Heading2,
  Italic,
  MapPin,
  Maximize2,
  Minimize2,
  Music,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Play,
  Plus,
  Quote,
  Save,
  Search,
  SeparatorHorizontal,
  Sparkles,
  Users,
  Volume2,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { OrnamentDivider } from "@/components/rpg";
import { BookCover3DMockup } from "@/components/shared/BookCover3DMockup";
import { Model3DViewer } from "@/components/shared/Model3DViewer";
import { useToast } from "@/components/ui/ToastProvider";
import { MentionText } from "@/components/wiki/MentionText";
import { ambientEngine } from "@/lib/audio/ambientEngine";
import { buildQuillStats, parseQuillDocument } from "@/lib/documents/quillBlocks";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { createCampaignDocument, updateCampaignDocument } from "@/lib/firebase/documents";
import {
  subscribeCampaignFactions,
  subscribeCampaignLocations,
  subscribeCampaignNpcs,
} from "@/lib/firebase/wiki";
import { cn } from "@/lib/utils";
import type {
  CampaignFaction,
  CampaignLocation,
  DiscoveredDocument,
  NpcComposite,
} from "@/lib/v5/types";
import {
  buildCampaignMentionTargets,
  parseMentionSegments,
  type WikiMentionTarget,
} from "@/lib/wiki/mentions";

interface QuillManuscriptStudioProps {
  documents: DiscoveredDocument[];
  isStoryteller: boolean;
}

const ROMAN_UNITS: Array<[number, string]> = [
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"],
];

function toRoman(num: number): string {
  let n = Math.max(1, Math.floor(num));
  if (n > 39) return String(n);
  let out = "";
  for (const [val, sym] of ROMAN_UNITS) {
    while (n >= val) {
      out += sym;
      n -= val;
    }
  }
  return out;
}

const ENTITY_TYPE_LABEL: Record<WikiMentionTarget["type"], string> = {
  npc: "NPC",
  faction: "Facção",
  location: "Local",
};

function EntityTypeIcon({ type }: { type: WikiMentionTarget["type"] }) {
  if (type === "npc") return <Users className="h-3.5 w-3.5 shrink-0 text-[var(--vvd-accent)]" aria-hidden />;
  if (type === "faction") return <Building2 className="h-3.5 w-3.5 shrink-0 text-[var(--vvd-accent)]" aria-hidden />;
  return <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--vvd-accent)]" aria-hidden />;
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
  const selectedDocIndex = useMemo(() => {
    if (!selectedDoc) return -1;
    return documents.findIndex((d) => d.id === selectedDoc.id);
  }, [documents, selectedDoc]);

  const [mode, setMode] = useState<"read" | "write">("read");
  const [paperMode, setPaperMode] = useState<"dark" | "paper">("dark");
  const [chaptersCollapsed, setChaptersCollapsed] = useState(false);
  const [inspectorCollapsed, setInspectorCollapsed] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [chapterSearch, setChapterSearch] = useState("");
  const [mentionPickerOpen, setMentionPickerOpen] = useState(false);

  const [titleDraft, setTitleDraft] = useState(selectedDoc?.title ?? "Novo Manuscrito");
  const [bodyDraft, setBodyDraft] = useState(selectedDoc?.description ?? "");
  const [chapterNote, setChapterNote] = useState("");
  const [saving, setSaving] = useState(false);

  // Live wiki entity subscriptions (respecting Fog of War via isStoryteller)
  const [npcs, setNpcs] = useState<NpcComposite[]>([]);
  const [factions, setFactions] = useState<CampaignFaction[]>([]);
  const [locations, setLocations] = useState<CampaignLocation[]>([]);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Reset local state when switching campaigns
  useEffect(() => {
    setSelectedDocId("");
    setChapterSearch("");
    setMentionPickerOpen(false);
  }, [campaign.id]);

  useEffect(() => {
    const unsubNpcs = subscribeCampaignNpcs(campaign.id, isStoryteller, setNpcs);
    const unsubFactions = subscribeCampaignFactions(campaign.id, isStoryteller, setFactions);
    const unsubLocations = subscribeCampaignLocations(campaign.id, isStoryteller, setLocations);
    return () => {
      unsubNpcs();
      unsubFactions();
      unsubLocations();
    };
  }, [campaign.id, isStoryteller]);

  useEffect(() => {
    if (selectedDoc) {
      setTitleDraft(selectedDoc.title);
      setBodyDraft(selectedDoc.description);
    }
  }, [selectedDoc?.id, selectedDoc?.title, selectedDoc?.description]);

  // Persist quick chapter notes locally per campaign/chapter
  const noteKey = `chronicle-quill-note:${campaign.id}:${selectedDoc?.id || "draft"}`;
  useEffect(() => {
    try {
      setChapterNote(window.localStorage.getItem(noteKey) ?? "");
    } catch {
      setChapterNote("");
    }
  }, [noteKey]);

  const handleNoteChange = (value: string) => {
    setChapterNote(value);
    try {
      window.localStorage.setItem(noteKey, value);
    } catch {
      // Storage is optional
    }
  };

  const mentionTargets = useMemo(
    () => buildCampaignMentionTargets(campaign.id, npcs, factions, locations),
    [campaign.id, npcs, factions, locations]
  );

  // Live "Neste capítulo" entity detection from @mentions and exact entity names in prose
  const citedEntities = useMemo(() => {
    if (!bodyDraft.trim() || mentionTargets.length === 0) return [];
    const seen = new Set<string>();
    const results: WikiMentionTarget[] = [];

    for (const seg of parseMentionSegments(bodyDraft, mentionTargets)) {
      if (seg.kind === "mention" && !seen.has(seg.target.id)) {
        seen.add(seg.target.id);
        results.push(seg.target);
      }
    }

    if (results.length < 12) {
      const lower = bodyDraft.toLowerCase();
      for (const target of mentionTargets) {
        if (results.length >= 12) break;
        if (seen.has(target.id)) continue;
        const name = target.name.trim();
        if (name.length < 3) continue;
        const idx = lower.indexOf(name.toLowerCase());
        if (idx === -1) continue;
        const before = idx > 0 ? lower[idx - 1] : " ";
        const after = idx + name.length < lower.length ? lower[idx + name.length] : " ";
        const boundaryRe = /[\s.,;:!?()[\]{}"'—–\-/\\@]/;
        if (boundaryRe.test(before) && boundaryRe.test(after)) {
          seen.add(target.id);
          results.push(target);
        }
      }
    }
    return results.slice(0, 12);
  }, [bodyDraft, mentionTargets]);

  const filteredDocuments = useMemo(() => {
    const q = chapterSearch.trim().toLowerCase();
    if (!q) return documents;
    return documents.filter((d) => d.title.toLowerCase().includes(q));
  }, [documents, chapterSearch]);

  const blocks = useMemo(() => parseQuillDocument(bodyDraft), [bodyDraft]);
  const stats = useMemo(() => buildQuillStats(bodyDraft), [bodyDraft]);

  const insertAtCursor = (text: string) => {
    const el = textareaRef.current;
    if (!el) {
      setBodyDraft((prev) => (prev ? `${prev.trimEnd()}\n\n${text}` : text));
      return;
    }
    const start = el.selectionStart ?? bodyDraft.length;
    const end = el.selectionEnd ?? bodyDraft.length;
    const next = `${bodyDraft.slice(0, start)}${text}${bodyDraft.slice(end)}`;
    setBodyDraft(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + text.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const wrapSelection = (before: string, after: string, placeholder: string) => {
    const el = textareaRef.current;
    if (!el) {
      insertAtCursor(`${before}${placeholder}${after}`);
      return;
    }
    const start = el.selectionStart ?? bodyDraft.length;
    const end = el.selectionEnd ?? bodyDraft.length;
    const selected = bodyDraft.slice(start, end) || placeholder;
    const replacement = `${before}${selected}${after}`;
    const next = `${bodyDraft.slice(0, start)}${replacement}${bodyDraft.slice(end)}`;
    setBodyDraft(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + before.length, start + before.length + selected.length);
    });
  };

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
          isVisible: true,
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
      "# Título do Manuscrito\n\nEscreva a narrativa aqui. Cite entidades com @Nome para vinculá-las ao painel lateral.\n\n[audio: https://exemplo.com/trilha.mp3 | Trilha da Cena]\n[sfx: /audio/sino.mp3 | Badalada]\n[3d: /models/artefato.glb | Relíquia]"
    );
    setMode("write");
  };

  const chapterLabel =
    selectedDocIndex >= 0 ? `Capítulo ${toRoman(selectedDocIndex + 1)}` : "Novo Capítulo";

  return (
    <section
      className="vvd-quill-studio"
      data-chapters-collapsed={chaptersCollapsed ? "true" : undefined}
      data-inspector-collapsed={inspectorCollapsed ? "true" : undefined}
      data-focus={focusMode ? "true" : undefined}
      aria-label="Estúdio Editorial Quill"
    >
      {/* Left Sidebar: Capítulos (desktop collapsible rail) */}
      <aside className="vvd-quill-chapters hidden p-2.5 lg:flex lg:flex-col lg:gap-2.5" aria-label="Capítulos">
        <div
          className={cn(
            "flex items-center gap-2",
            chaptersCollapsed ? "justify-center" : "justify-between"
          )}
        >
          {!chaptersCollapsed ? (
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-[var(--text-primary)]">Capítulos</p>
              <p className="font-mono-num text-[11px] text-[var(--text-muted)]">
                {documents.length} {documents.length === 1 ? "registro" : "registros"}
              </p>
            </div>
          ) : null}
          <button
            type="button"
            onClick={() => setChaptersCollapsed((prev) => !prev)}
            aria-expanded={!chaptersCollapsed}
            aria-label={chaptersCollapsed ? "Expandir capítulos" : "Recolher capítulos"}
            title={chaptersCollapsed ? "Expandir capítulos" : "Recolher capítulos"}
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)] text-[var(--text-secondary)] hover:border-[var(--vvd-accent)] hover:text-[var(--text-primary)]"
          >
            {chaptersCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" aria-hidden />
            ) : (
              <PanelLeftClose className="h-4 w-4" aria-hidden />
            )}
          </button>
        </div>

        {!chaptersCollapsed ? (
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden
            />
            <input
              type="search"
              value={chapterSearch}
              onChange={(e) => setChapterSearch(e.target.value)}
              placeholder="Buscar capítulo..."
              aria-label="Buscar capítulo"
              className="input-dark min-h-9 w-full rounded-[var(--vvd-radius-sm)] py-1.5 pr-2.5 pl-8 text-xs"
            />
          </div>
        ) : null}

        <ul className="chronicle-scroll flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto">
          {filteredDocuments.length === 0 ? (
            !chaptersCollapsed ? (
              <li className="px-2 py-3 text-xs text-[var(--text-muted)]">
                Nenhum capítulo encontrado.
              </li>
            ) : null
          ) : (
            filteredDocuments.map((doc) => {
              const globalIdx = documents.findIndex((d) => d.id === doc.id);
              const roman = toRoman(globalIdx + 1);
              const active = selectedDoc?.id === doc.id;
              return (
                <li key={doc.id}>
                  <button
                    type="button"
                    data-active={active ? "true" : undefined}
                    onClick={() => setSelectedDocId(doc.id)}
                    title={doc.title}
                    className={cn(
                      "vvd-quill-chapter-btn",
                      chaptersCollapsed && "justify-center px-1"
                    )}
                  >
                    <span className="font-display shrink-0 text-xs font-bold text-[var(--vvd-accent)]">
                      {roman}
                    </span>
                    {!chaptersCollapsed ? (
                      <span className="min-w-0 flex-1 truncate text-xs font-medium">
                        {doc.title}
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })
          )}
        </ul>

        <button
          type="button"
          onClick={handleCreateBlank}
          title="Novo capítulo"
          className={cn(
            "btn-ghost-glass inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[var(--vvd-radius-sm)] text-xs font-semibold",
            chaptersCollapsed ? "px-1" : "px-3"
          )}
        >
          <Plus className="h-4 w-4 shrink-0 text-[var(--vvd-accent)]" aria-hidden />
          {!chaptersCollapsed ? <span>Novo Capítulo</span> : null}
        </button>
      </aside>

      {/* Center Manuscript Canvas */}
      <div
        className="vvd-quill-sheet flex min-w-0 flex-col p-4 sm:p-7"
        data-paper-mode={paperMode}
      >
        {/* Sheet Top Bar */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-current/15 pb-3">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="font-mono-num rounded-[var(--vvd-radius-sm)] border border-current/20 px-2 py-0.5 text-[11px] font-semibold">
              {chapterLabel}
            </span>
            {/* Mobile compact chapter picker */}
            <select
              aria-label="Selecionar manuscrito"
              value={selectedDoc?.id ?? ""}
              onChange={(e) => setSelectedDocId(e.target.value)}
              className="vvd-quill-field min-h-11 max-w-[200px] rounded-[var(--radius-control)] px-2.5 text-xs lg:hidden"
            >
              {documents.length === 0 ? (
                <option value="">Sem documentos</option>
              ) : (
                documents.map((d, i) => (
                  <option key={d.id} value={d.id}>
                    {toRoman(i + 1)} · {d.title}
                  </option>
                ))
              )}
            </select>
            <button
              type="button"
              onClick={handleCreateBlank}
              className="vvd-quill-pill lg:hidden"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden />
              Novo
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFocusMode((prev) => !prev)}
              aria-pressed={focusMode}
              className="vvd-quill-pill hidden lg:inline-flex"
            >
              {focusMode ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5" aria-hidden />
                  Sair do Foco
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden />
                  Focar
                </>
              )}
            </button>
          </div>
        </div>

        <div className="flex-1">
          {mode === "write" ? (
            <div className="mx-auto max-w-3xl space-y-4">
              <div className="vvd-quill-toolbar" role="toolbar" aria-label="Formatação e gatilhos">
                <button
                  type="button"
                  onClick={() => insertAtCursor("\n# ")}
                  aria-label="Inserir título"
                  title="Título"
                  className="vvd-quill-pill"
                >
                  <Heading2 className="h-3.5 w-3.5" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => wrapSelection("**", "**", "texto")}
                  aria-label="Negrito"
                  title="Negrito"
                  className="vvd-quill-pill"
                >
                  <Bold className="h-3.5 w-3.5" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => wrapSelection("*", "*", "texto")}
                  aria-label="Itálico"
                  title="Itálico"
                  className="vvd-quill-pill"
                >
                  <Italic className="h-3.5 w-3.5" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => insertAtCursor("\n> ")}
                  aria-label="Citação"
                  title="Citação"
                  className="vvd-quill-pill"
                >
                  <Quote className="h-3.5 w-3.5" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => insertAtCursor("\n\n---\n\n")}
                  aria-label="Quebra de cena"
                  title="Quebra de cena"
                  className="vvd-quill-pill"
                >
                  <SeparatorHorizontal className="h-3.5 w-3.5" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => setMentionPickerOpen((prev) => !prev)}
                  aria-expanded={mentionPickerOpen}
                  className="vvd-quill-pill"
                >
                  <AtSign className="h-3.5 w-3.5" aria-hidden />
                  Menção
                </button>
                <button
                  type="button"
                  onClick={() =>
                    insertSnippet("[audio: https://exemplo.com/trilha.mp3 | Trilha Ambiente]")
                  }
                  className="vvd-quill-pill"
                >
                  <Music className="h-3.5 w-3.5" aria-hidden />+ Trilha
                </button>
                <button
                  type="button"
                  onClick={() =>
                    insertSnippet("[sfx: /audio/efeito.mp3 | Efeito Sonoro]")
                  }
                  className="vvd-quill-pill"
                >
                  <Volume2 className="h-3.5 w-3.5" aria-hidden />+ SFX
                </button>
                <button
                  type="button"
                  onClick={() =>
                    insertSnippet("[3d: https://cdn.exemplo.com/artefato.glb | Artefato 3D]")
                  }
                  className="vvd-quill-pill"
                >
                  <Box className="h-3.5 w-3.5" aria-hidden />+ 3D
                </button>
              </div>

              {mentionPickerOpen && mentionTargets.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 rounded-[var(--vvd-radius-sm)] border border-current/20 p-2">
                  {mentionTargets.slice(0, 12).map((target) => (
                    <button
                      key={target.id}
                      type="button"
                      onClick={() => {
                        insertAtCursor(`@${target.name} `);
                        setMentionPickerOpen(false);
                      }}
                      className="vvd-quill-pill"
                    >
                      <EntityTypeIcon type={target.type} />
                      <span>{target.name}</span>
                    </button>
                  ))}
                </div>
              ) : null}

              <input
                type="text"
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                placeholder="Título do manuscrito"
                className="vvd-quill-title font-display text-2xl font-bold"
              />

              <textarea
                ref={textareaRef}
                rows={16}
                value={bodyDraft}
                onChange={(e) => setBodyDraft(e.target.value)}
                placeholder="Escreva em Markdown simples, cite entidades com @Nome ou use [audio: ...], [sfx: ...] e [3d: ...]"
                className="vvd-quill-editor rpg-prose"
              />
            </div>
          ) : (
            <article className="rpg-prose mx-auto max-w-2xl space-y-4 [overflow-wrap:anywhere]">
              <header className="space-y-3 pb-2 text-center">
                <h2 className="font-display text-3xl font-bold">{titleDraft}</h2>
                <OrnamentDivider className="mx-auto max-w-[14rem] opacity-70" />
              </header>

              {blocks.length === 0 ? (
                <p className="text-center text-sm opacity-75">
                  Este manuscrito ainda está em branco. Alterne para Escrita para redigir.
                </p>
              ) : (
                blocks.map((block, idx) => {
                  if (block.kind === "heading") {
                    return (
                      <h3 key={idx} className="font-display pt-2 text-lg font-bold">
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
                          <Music className="h-4 w-4 shrink-0" aria-hidden />
                          {block.label}
                        </span>
                        <button
                          type="button"
                          onClick={() => void ambientEngine.playAmbient(block.url, block.label)}
                          className="btn-accent inline-flex min-h-11 items-center gap-1 rounded px-3 text-[11px] font-semibold"
                        >
                          <Play className="h-3 w-3" aria-hidden />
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
                          <Sparkles className="h-3.5 w-3.5 text-[var(--vvd-accent)]" aria-hidden />
                          SFX: {block.label}
                        </span>
                        <button
                          type="button"
                          onClick={() => void ambientEngine.playSfx(block.url)}
                          className="vvd-quill-pill"
                        >
                          <Volume2 className="h-3 w-3" aria-hidden />
                          Disparar
                        </button>
                      </div>
                    );
                  }
                  if (block.kind === "model3d") {
                    return <Model3DViewer key={idx} url={block.url} label={block.label} />;
                  }
                  return (
                    <MentionText
                      key={idx}
                      text={block.text}
                      targets={mentionTargets}
                      isStoryteller={isStoryteller}
                      className="text-sm leading-7 text-inherit"
                    />
                  );
                })
              )}
            </article>
          )}
        </div>

        {/* Floating Bottom Controls Dock */}
        <div className="vvd-quill-dock" role="toolbar" aria-label="Controles do capítulo">
          <div className="flex rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] p-0.5">
            <button
              type="button"
              onClick={() => setMode("read")}
              aria-pressed={mode === "read"}
              className={cn(
                "inline-flex min-h-11 items-center gap-1 rounded-[var(--vvd-radius-sm)] px-2.5 text-xs font-semibold",
                mode === "read"
                  ? "bg-[var(--vvd-accent)] text-[var(--vvd-accent-ink)]"
                  : "text-[var(--text-secondary)]"
              )}
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden />
              Leitura
            </button>
            <button
              type="button"
              onClick={() => setMode("write")}
              aria-pressed={mode === "write"}
              className={cn(
                "inline-flex min-h-11 items-center gap-1 rounded-[var(--vvd-radius-sm)] px-2.5 text-xs font-semibold",
                mode === "write"
                  ? "bg-[var(--vvd-accent)] text-[var(--vvd-accent-ink)]"
                  : "text-[var(--text-secondary)]"
              )}
            >
              <Feather className="h-3.5 w-3.5" aria-hidden />
              Escrita
            </button>
          </div>

          <button
            type="button"
            onClick={() => setPaperMode((p) => (p === "dark" ? "paper" : "dark"))}
            className="btn-ghost-glass inline-flex min-h-11 items-center gap-1.5 rounded-[var(--vvd-radius-sm)] px-2.5 text-xs font-medium"
          >
            {paperMode === "paper" ? "Folha Clara" : "Folha Noturna"}
          </button>

          {mode === "write" ? (
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave()}
              className="btn-accent inline-flex min-h-11 items-center gap-1.5 rounded-[var(--vvd-radius-sm)] px-3 text-xs font-semibold"
            >
              <Save className="h-3.5 w-3.5" aria-hidden />
              {saving ? "Salvando..." : "Salvar"}
            </button>
          ) : null}
        </div>
      </div>

      {/* Right Contextual Inspector */}
      <aside className="vvd-quill-inspector space-y-3 p-3" aria-label="Inspetor do capítulo">
        <div
          className={cn(
            "flex items-center gap-2",
            inspectorCollapsed ? "justify-center" : "justify-between"
          )}
        >
          {!inspectorCollapsed ? (
            <p className="truncate text-xs font-bold text-[var(--text-primary)]">Inspetor</p>
          ) : null}
          <button
            type="button"
            onClick={() => setInspectorCollapsed((prev) => !prev)}
            aria-expanded={!inspectorCollapsed}
            aria-label={inspectorCollapsed ? "Expandir inspetor" : "Recolher inspetor"}
            title={inspectorCollapsed ? "Expandir inspetor" : "Recolher inspetor"}
            className="hidden min-h-11 min-w-11 shrink-0 items-center justify-center rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)] text-[var(--text-secondary)] hover:border-[var(--vvd-accent)] hover:text-[var(--text-primary)] lg:inline-flex"
          >
            {inspectorCollapsed ? (
              <PanelRightOpen className="h-4 w-4" aria-hidden />
            ) : (
              <PanelRightClose className="h-4 w-4" aria-hidden />
            )}
          </button>
        </div>

        <div className={cn("space-y-3", inspectorCollapsed && "lg:hidden")}>
          {/* Live "Neste capítulo" Mentions Card */}
          <div className="space-y-2 rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)]/50 p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-[var(--text-primary)]">Neste capítulo</p>
              <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
                {citedEntities.length}
              </span>
            </div>

            {citedEntities.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                Cite com <span className="font-mono-num">@Nome</span> no texto para vincular NPCs, facções e locais aqui.
              </p>
            ) : (
              <div className="space-y-1.5">
                {citedEntities.map((entity) => (
                  <Link
                    key={entity.id}
                    href={entity.href}
                    className="vvd-quill-mention-card"
                  >
                    <EntityTypeIcon type={entity.type} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold">{entity.name}</p>
                      <p className="truncate text-[11px] text-[var(--text-muted)]">
                        {ENTITY_TYPE_LABEL[entity.type]}
                        {entity.subtitle ? ` · ${entity.subtitle}` : ""}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {mode === "write" && mentionTargets.length > 0 ? (
              <div className="flex flex-wrap gap-1 pt-1">
                {mentionTargets.slice(0, 5).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => insertAtCursor(`@${t.name} `)}
                    className="rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-surface)] px-2 py-1 text-[11px] text-[var(--text-secondary)] hover:border-[var(--vvd-accent)] hover:text-[var(--text-primary)]"
                  >
                    +{t.name}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {/* Chapter Quick Notes */}
          <div className="space-y-2 rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)]/50 p-3">
            <label
              htmlFor="quill-chapter-notes"
              className="block text-xs font-bold text-[var(--text-primary)]"
            >
              Notas do capítulo
            </label>
            <textarea
              id="quill-chapter-notes"
              rows={3}
              value={chapterNote}
              onChange={(e) => handleNoteChange(e.target.value)}
              placeholder="Anotações rápidas desta cena (salvo neste navegador)..."
              className="input-dark w-full resize-y rounded-[var(--vvd-radius-sm)] p-2 text-xs"
            />
          </div>

          {/* Manuscript Metrics */}
          <div className="space-y-2 rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)]/50 p-3 text-xs">
            <p className="font-bold text-[var(--text-primary)]">Métricas do Manuscrito</p>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Palavras</span>
              <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                {stats.words}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Leitura estimada</span>
              <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                ~{stats.readingMinutes} min
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Áudio / SFX</span>
              <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                {stats.audioTriggers} / {stats.sfxTriggers}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Artefatos 3D</span>
              <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                {stats.models3d}
              </span>
            </div>
          </div>

          {/* 3D Book Cover Mockup */}
          <div className="rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)]/50 p-3">
            <p className="mb-2 text-xs font-bold text-[var(--text-primary)]">Edição da Crônica</p>
            <BookCover3DMockup
              campaignName={campaign.name}
              system={campaign.system}
              cover={campaign.journalCover}
              compact
            />
          </div>
        </div>
      </aside>
    </section>
  );
}
