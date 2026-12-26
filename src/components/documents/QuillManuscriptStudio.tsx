"use client";

import {
  ArrowUpRight,
  AtSign,
  ImagePlus,
  Bold,
  BookOpen,
  Box,
  Building2,
  Feather,
  Heading2,
  History,
  Italic,
  ListChecks,
  MapPin,
  Maximize,
  Maximize2,
  Minimize,
  Minimize2,
  Music,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Play,
  Plus,
  Quote,
  RotateCcw,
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
import { ImageUpload } from "@/components/ui/ImageUpload";
import { useToast } from "@/components/ui/ToastProvider";
import { MentionText } from "@/components/wiki/MentionText";
import { ambientEngine } from "@/lib/audio/ambientEngine";
import { buildQuillStats, parseQuillDocument } from "@/lib/documents/quillBlocks";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { createCampaignDocument, updateCampaignDocument } from "@/lib/firebase/documents";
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
  npcs: NpcComposite[];
  factions: CampaignFaction[];
  locations: CampaignLocation[];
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
  if (type === "npc") return <Users className="h-3.5 w-3.5 shrink-0 text-[var(--accent-muted)]" aria-hidden />;
  if (type === "faction") return <Building2 className="h-3.5 w-3.5 shrink-0 text-[var(--accent-muted)]" aria-hidden />;
  return <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--accent-muted)]" aria-hidden />;
}

function toTimestampMs(value: unknown): number {
  if (!value) return Number.MAX_SAFE_INTEGER;
  if (typeof value === "number") return value;
  if (value instanceof Date) return value.getTime();
  if (typeof value === "string") {
    const ms = Date.parse(value);
    return Number.isNaN(ms) ? Number.MAX_SAFE_INTEGER : ms;
  }
  if (typeof value === "object") {
    const maybe = value as { toMillis?: () => number; seconds?: number };
    if (typeof maybe.toMillis === "function") return maybe.toMillis();
    if (typeof maybe.seconds === "number") return maybe.seconds * 1000;
  }
  return Number.MAX_SAFE_INTEGER;
}

export function QuillManuscriptStudio({
  documents,
  npcs,
  factions,
  locations,
  isStoryteller,
}: QuillManuscriptStudioProps) {
  const { campaign, member } = useCampaign();
  const { user } = useAuth();
  const { pushToast } = useToast();

  const orderedDocuments = useMemo(
    () =>
      [...documents].sort(
        (a, b) => toTimestampMs(a.createdAt) - toTimestampMs(b.createdAt) || a.id.localeCompare(b.id)
      ),
    [documents]
  );

  const [selectedDocId, setSelectedDocId] = useState<string>(orderedDocuments[0]?.id ?? "");
  const selectedDoc = useMemo(
    () =>
      selectedDocId === "__new__"
        ? null
        : (orderedDocuments.find((d) => d.id === selectedDocId) ?? orderedDocuments[0] ?? null),
    [orderedDocuments, selectedDocId]
  );
  const selectedDocIndex = useMemo(() => {
    if (!selectedDoc) return -1;
    return orderedDocuments.findIndex((d) => d.id === selectedDoc.id);
  }, [orderedDocuments, selectedDoc]);

  const [mode, setMode] = useState<"read" | "write">("read");
  const [paperMode, setPaperMode] = useState<"dark" | "paper">("dark");
  const [chaptersCollapsed, setChaptersCollapsed] = useState(false);
  const [inspectorCollapsed, setInspectorCollapsed] = useState(false);
  const [inspectorTab, setInspectorTab] = useState<"home" | "drafts" | "planner">("home");
  const studioRef = useRef<HTMLElement>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [chapterSearch, setChapterSearch] = useState("");
  const [mentionPickerOpen, setMentionPickerOpen] = useState(false);

  const [titleDraft, setTitleDraft] = useState(selectedDoc?.title ?? "Novo Manuscrito");
  const [bodyDraft, setBodyDraft] = useState(selectedDoc?.description ?? "");
  const [coverDraft, setCoverDraft] = useState<string | null | undefined>();
  const cover = coverDraft === undefined ? selectedDoc?.imageUrl : coverDraft;
  useEffect(() => setCoverDraft(undefined), [campaign.id, selectedDoc?.id]);

  const [chapterNote, setChapterNote] = useState("");
  const [draftSnapshots, setDraftSnapshots] = useState<Array<{ id: string; savedAt: string; body: string; words: number }>>([]);
  const [plannerBeats, setPlannerBeats] = useState<Array<{ id: string; label: string; text: string; done: boolean }>>([
    { id: "hook", label: "Gancho Inicial", text: "", done: false },
    { id: "dev", label: "Desenvolvimento", text: "", done: false },
    { id: "climax", label: "Clímax / Revelação", text: "", done: false },
    { id: "cliff", label: "Gancho Final", text: "", done: false },
  ]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!fullscreen) return;
    const syncFullscreen = () => setFullscreen(document.fullscreenElement === studioRef.current);
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !document.fullscreenElement && !document.querySelector('[aria-modal="true"]')) {
        setFullscreen(false);
      }
    };
    document.addEventListener("fullscreenchange", syncFullscreen);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("fullscreenchange", syncFullscreen);
      document.removeEventListener("keydown", onEscape);
    };
  }, [fullscreen]);

  const toggleFullscreen = () => {
    const studio = studioRef.current;
    if (!studio) return;
    if (document.fullscreenElement === studio) {
      void document.exitFullscreen();
      return;
    }
    setFullscreen(!fullscreen);
    if (!fullscreen && document.fullscreenEnabled) {
      // Keep the viewport layout if the browser denies native fullscreen.
      void studio.requestFullscreen().catch(() => {});
    }
  };

  const textareaRef = useRef<HTMLTextAreaElement>(null);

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

  const draftsKey = `chronicle-quill-drafts:${campaign.id}:${selectedDoc?.id || "draft"}`;
  const plannerKey = `chronicle-quill-planner:${campaign.id}:${selectedDoc?.id || "draft"}`;

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(draftsKey);
      setDraftSnapshots(raw ? (JSON.parse(raw) as typeof draftSnapshots) : []);
    } catch {
      setDraftSnapshots([]);
    }
    try {
      const rawPlanner = window.localStorage.getItem(plannerKey);
      if (rawPlanner) {
        setPlannerBeats(JSON.parse(rawPlanner) as typeof plannerBeats);
      } else {
        setPlannerBeats([
          { id: "hook", label: "Gancho Inicial", text: "", done: false },
          { id: "dev", label: "Desenvolvimento", text: "", done: false },
          { id: "climax", label: "Clímax / Revelação", text: "", done: false },
          { id: "cliff", label: "Gancho Final", text: "", done: false },
        ]);
      }
    } catch {
      // Storage is optional
    }
  }, [draftsKey, plannerKey]);

  const handleSaveSnapshot = () => {
    const words = bodyDraft.trim() ? bodyDraft.trim().split(/\s+/).length : 0;
    const entry = {
      id: `${Date.now().toString(36)}`,
      savedAt: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
      body: bodyDraft,
      words,
    };
    const next = [entry, ...draftSnapshots].slice(0, 8);
    setDraftSnapshots(next);
    try {
      window.localStorage.setItem(draftsKey, JSON.stringify(next));
    } catch {
      // Storage is optional
    }
    pushToast({ title: "Rascunho salvo localmente", variant: "success" });
  };

  const handleRestoreSnapshot = (snapBody: string) => {
    setBodyDraft(snapBody);
    setMode("write");
    pushToast({ title: "Rascunho restaurado no editor", variant: "info" });
  };

  const handleUpdateBeat = (id: string, patch: Partial<{ text: string; done: boolean }>) => {
    const next = plannerBeats.map((b) => (b.id === id ? { ...b, ...patch } : b));
    setPlannerBeats(next);
    try {
      window.localStorage.setItem(plannerKey, JSON.stringify(next));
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

  const chapters = useMemo(
    () => orderedDocuments.map((doc, index) => ({
      ...doc,
      roman: toRoman(index + 1),
      words: buildQuillStats(doc.description).words,
    })),
    [orderedDocuments]
  );

  const filteredDocuments = useMemo(() => {
    const q = chapterSearch.trim().toLowerCase();
    if (!q) return chapters;
    return chapters.filter((d) => d.title.toLowerCase().includes(q));
  }, [chapters, chapterSearch]);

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
          imageUrl: coverDraft,
        });
        pushToast({ title: "Manuscrito salvo", variant: "success" });
      } else {
        const newId = await createCampaignDocument(campaign.id, {
          title: titleDraft.trim() || "Manuscrito da Crônica",
          description: bodyDraft,
          imageUrl: cover ?? null,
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
    setSelectedDocId("__new__");
    setCoverDraft(null);
    setTitleDraft("");
    setBodyDraft("");
    setMode("write");
  };

  const chapterLabel =
    selectedDocIndex >= 0 ? `Capítulo ${toRoman(selectedDocIndex + 1)}` : "Novo capítulo";

  return (
    <section
      ref={studioRef}
      className="vvd-quill-studio"
      data-fullscreen={fullscreen || undefined}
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
              <p className="truncate text-xs font-bold text-[var(--text-primary)]">{campaign.name}</p>
              <p className="font-mono-num text-[11px] text-[var(--text-muted)]">
                {documents.length} {documents.length === 1 ? "capítulo" : "capítulos"}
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
              const active = selectedDoc?.id === doc.id;
              const words = active ? stats.words : doc.words;
              return (
                <li key={doc.id}>
                  <button
                    type="button"
                    aria-current={active ? "page" : undefined}
                    data-active={active ? "true" : undefined}
                    disabled={uploading}
                    onClick={() => setSelectedDocId(doc.id)}
                    title={doc.title}
                    className={cn(
                      "vvd-quill-chapter-btn",
                      chaptersCollapsed && "justify-center px-1"
                    )}
                  >
                    <span className="font-display shrink-0 text-xs font-bold text-[var(--accent-muted)]">
                      {doc.roman}
                    </span>
                    {!chaptersCollapsed ? (
                      <span className="min-w-0 flex-1 truncate text-xs font-medium">
                        {doc.title}
                      </span>
                    ) : null}
                    {!chaptersCollapsed ? (
                      <span className="font-mono-num shrink-0 text-[11px]">
                        {words} {words === 1 ? "palavra" : "palavras"}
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
          disabled={uploading}
          onClick={handleCreateBlank}
          title="Novo capítulo"
          className={cn(
            "vvd-quill-new inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[var(--vvd-radius-sm)] text-xs font-semibold",
            chaptersCollapsed ? "px-1" : "px-3"
          )}
        >
          <Plus className="h-4 w-4 shrink-0 text-[var(--accent-muted)]" aria-hidden />
          {!chaptersCollapsed ? <span>Novo capítulo</span> : null}
        </button>
      </aside>

      {/* Center Manuscript Canvas */}
      <div
        className="vvd-quill-sheet flex min-w-0 flex-col px-4 py-2 sm:px-6 xl:px-8"
        data-paper-mode={paperMode}
      >
        {/* Sheet Top Bar */}
        <div className="flex items-center justify-between gap-1">
          <div className="flex min-w-0 items-center gap-1">
            <span className="hidden items-center gap-2 text-xs lg:inline-flex">
              <BookOpen className="h-4 w-4" aria-hidden />
              {stats.words} {stats.words === 1 ? "palavra" : "palavras"}
            </span>
            {/* Mobile compact chapter picker */}
            <select
              disabled={uploading}
              aria-label="Selecionar manuscrito"
              value={selectedDoc?.id ?? ""}
              onChange={(e) => setSelectedDocId(e.target.value)}
              className="vvd-quill-field min-h-11 min-w-0 max-w-[200px] rounded-[var(--radius-control)] px-2.5 text-xs lg:hidden"
            >
              {!selectedDoc && <option value="">Novo capítulo</option>}
              {orderedDocuments.map((d, i) => (
                  <option key={d.id} value={d.id}>
                    {toRoman(i + 1)} · {d.title}
                  </option>
              ))}
            </select>
            <button
              type="button"
              disabled={uploading}
              onClick={handleCreateBlank}
              className="vvd-quill-pill inline-flex lg:hidden"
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
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-pressed={fullscreen}
              title={fullscreen ? "Sair da tela cheia" : "Tela cheia"}
              className="vvd-quill-pill inline-flex"
            >
              {fullscreen ? <Minimize size={16} aria-hidden /> : <Maximize size={16} aria-hidden />}
              <span className="sr-only xl:not-sr-only">{fullscreen ? "Sair da tela cheia" : "Tela cheia"}</span>
            </button>
          </div>
        </div>

        <div className="vvd-quill-page chronicle-scroll min-h-0 flex-1" key={selectedDocId + mode}>
          <header className="mb-3 text-center">
            <p className="text-xs tracking-widest uppercase opacity-75">{chapterLabel}</p>
            {mode === "write" ? (
              <input
                type="text"
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                placeholder="Título do manuscrito"
                aria-label="Título do manuscrito"
                className="vvd-quill-title font-display text-2xl font-bold"
              />
            ) : (
              <h2 className="font-display py-1 text-2xl font-bold [overflow-wrap:anywhere]">{titleDraft}</h2>
            )}
            <OrnamentDivider className="mx-auto max-w-[6rem] opacity-55" />
          </header>
          {cover && (
            <img src={cover} alt={`Capa de ${titleDraft}`} className="mb-4 aspect-video max-h-[29dvh] w-full rounded-xl object-cover" />
          )}
          {mode === "write" ? (
            <div className="space-y-4">
              <details className="vvd-quill-cover" data-covered={!!cover}>
                <summary title={cover ? "Alterar capa" : "Adicionar capa"} className="flex min-h-11 cursor-pointer items-center gap-2 text-xs">
                  <ImagePlus className="h-4 w-4" aria-hidden />
                  <span className={cover ? "sr-only" : undefined}>{cover ? "Alterar capa" : "Adicionar capa"}</span>
                </summary>
                <ImageUpload
                  value={cover ?? null}
                  onChange={setCoverDraft}
                  onUploadingChange={setUploading}
                  label="Capa do capítulo"
                  aspect="free"
                />
              </details>
              <div className="vvd-quill-toolbar" role="toolbar" aria-label="Formatação e gatilhos">
                <button
                  type="button"
                  onClick={() => insertAtCursor("\n# ")}
                  aria-label="Inserir título"
                  title="Título"
                  className="vvd-quill-pill inline-flex"
                >
                  <Heading2 className="h-3.5 w-3.5" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => wrapSelection("**", "**", "texto")}
                  aria-label="Negrito"
                  title="Negrito"
                  className="vvd-quill-pill inline-flex"
                >
                  <Bold className="h-3.5 w-3.5" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => wrapSelection("*", "*", "texto")}
                  aria-label="Itálico"
                  title="Itálico"
                  className="vvd-quill-pill inline-flex"
                >
                  <Italic className="h-3.5 w-3.5" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => insertAtCursor("\n> ")}
                  aria-label="Citação"
                  title="Citação"
                  className="vvd-quill-pill inline-flex"
                >
                  <Quote className="h-3.5 w-3.5" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => insertAtCursor("\n\n---\n\n")}
                  aria-label="Quebra de cena"
                  title="Quebra de cena"
                  className="vvd-quill-pill inline-flex"
                >
                  <SeparatorHorizontal className="h-3.5 w-3.5" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => setMentionPickerOpen((prev) => !prev)}
                  aria-expanded={mentionPickerOpen}
                  title="Menção"
                  aria-label="Menção"
                  className="vvd-quill-pill inline-flex"
                >
                  <AtSign className="h-3.5 w-3.5" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    insertSnippet("[audio: https://exemplo.com/trilha.mp3 | Trilha Ambiente]")
                  }
                  title="Trilha"
                  aria-label="Trilha"
                  className="vvd-quill-pill inline-flex"
                >
                  <Music className="h-3.5 w-3.5" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    insertSnippet("[sfx: /audio/efeito.mp3 | Efeito Sonoro]")
                  }
                  title="SFX"
                  aria-label="SFX"
                  className="vvd-quill-pill inline-flex"
                >
                  <Volume2 className="h-3.5 w-3.5" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    insertSnippet("[3d: https://cdn.exemplo.com/artefato.glb | Artefato 3D]")
                  }
                  title="3D"
                  aria-label="3D"
                  className="vvd-quill-pill inline-flex"
                >
                  <Box className="h-3.5 w-3.5" aria-hidden />
                </button>
              </div>

              {mentionPickerOpen && mentionTargets.length > 0 ? (
                <div className="flex flex-wrap justify-center gap-1.5 rounded-[var(--vvd-radius-sm)] border border-current/15 p-2">
                  {mentionTargets.slice(0, 12).map((target) => (
                    <button
                      key={target.id}
                      type="button"
                      onClick={() => {
                        insertAtCursor(`@${target.name} `);
                        setMentionPickerOpen(false);
                      }}
                      className="vvd-quill-pill inline-flex"
                    >
                      <EntityTypeIcon type={target.type} />
                      <span>{target.name}</span>
                    </button>
                  ))}
                </div>
              ) : null}

              <textarea
                ref={textareaRef}
                rows={16}
                value={bodyDraft}
                onChange={(e) => setBodyDraft(e.target.value)}
                placeholder="Comece a escrever… Use @ para mencionar alguém."
                aria-label="Texto do capítulo"
                className="vvd-quill-editor rpg-prose"
              />
            </div>
          ) : (
            <article className="rpg-prose mx-auto max-w-2xl space-y-4 pt-1 [overflow-wrap:anywhere]">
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
                        className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-current/20 bg-current/5 px-3 py-2 text-xs"
                      >
                        <span className="inline-flex items-center gap-2 font-medium">
                          <Sparkles className="h-3.5 w-3.5 text-[var(--accent-muted)]" aria-hidden />
                          SFX: {block.label}
                        </span>
                        <button
                          type="button"
                          onClick={() => void ambientEngine.playSfx(block.url)}
                          className="vvd-quill-pill inline-flex"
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
          <button
            type="button"
            disabled={uploading}
            onClick={() => setMode("read")}
            aria-pressed={mode === "read"}
            className="vvd-quill-dock-btn"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden />
            Leitura
          </button>
          <button
            type="button"
            onClick={() => setMode("write")}
            aria-pressed={mode === "write"}
            className="vvd-quill-dock-btn"
          >
            <Feather className="h-3.5 w-3.5" aria-hidden />
            Escrita
          </button>
          <button
            type="button"
            onClick={() => setPaperMode((p) => (p === "dark" ? "paper" : "dark"))}
            aria-pressed={paperMode === "paper"}
            className="vvd-quill-dock-btn"
          >
            {paperMode === "paper" ? "Papel" : "Noite"}
          </button>
          {mode === "write" ? (
            <button
              type="button"
              disabled={saving || uploading}
              data-primary="true"
              onClick={() => void handleSave()}
              className="vvd-quill-dock-btn"
            >
              <Save className="h-3.5 w-3.5" aria-hidden />
              {saving ? "Salvando..." : "Salvar"}
            </button>
          ) : null}
        </div>
      </div>

      {/* Right Contextual Inspector */}
      <aside className="vvd-quill-inspector space-y-4 p-3.5" aria-label="Inspetor do capítulo">
        <div className="flex items-center justify-between">
          <div
            role="tablist"
            aria-label="Abas do inspetor"
            className="vvd-quill-tools"
          >
            {(
              [
                { id: "home", label: "Início", icon: BookOpen },
                { id: "drafts", label: "Rascunhos", icon: History },
                { id: "planner", label: "Planejador", icon: ListChecks },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const selected = inspectorTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  title={tab.label}
                  aria-selected={selected}
                  onClick={() => setInspectorTab(tab.id)}
                  className="vvd-quill-tool"
                >
                  <Icon className="h-3 w-3 shrink-0" aria-hidden />
                  <span className="sr-only">{tab.label}</span>
                </button>
              );
            })}
          </div>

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
          {inspectorTab === "drafts" ? (
            <section className="vvd-quill-inspector-card space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-[var(--text-primary)]">Rascunhos locais</p>
                <button
                  type="button"
                  onClick={handleSaveSnapshot}
                  className="btn-accent inline-flex min-h-8 items-center gap-1 rounded-[var(--vvd-radius-sm)] px-2 text-[11px] font-semibold"
                >
                  <Plus className="h-3 w-3" aria-hidden />
                  Snapshot
                </button>
              </div>
              {draftSnapshots.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">
                  Salve snapshots locais para comparar versões antes de gravar no manuscrito.
                </p>
              ) : (
                <ul className="space-y-2">
                  {draftSnapshots.map((snap) => (
                    <li
                      key={snap.id}
                      className="rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)] p-2 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                          {snap.savedAt} · {snap.words} pal.
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRestoreSnapshot(snap.body)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent-muted)] hover:underline"
                        >
                          <RotateCcw className="h-3 w-3" aria-hidden />
                          Restaurar
                        </button>
                      </div>
                      <p className="mt-1 line-clamp-2 text-[11px] text-[var(--text-muted)]">
                        {snap.body.slice(0, 120) || "(vazio)"}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ) : null}

          {inspectorTab === "planner" ? (
            <section className="vvd-quill-inspector-card space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-[var(--text-primary)]">Estrutura da Cena</p>
                <Link
                  href={`/c/${campaign.id}/board`}
                  className="text-[11px] font-semibold text-[var(--accent-muted)] hover:underline"
                >
                  Moodboard
                </Link>
              </div>
              <div className="space-y-2">
                {plannerBeats.map((beat) => (
                  <div
                    key={beat.id}
                    className="rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)] p-2"
                  >
                    <label className="flex cursor-pointer items-center gap-2 text-[11px] font-semibold text-[var(--text-primary)]">
                      <input
                        type="checkbox"
                        checked={beat.done}
                        onChange={(e) => handleUpdateBeat(beat.id, { done: e.target.checked })}
                        className="accent-[var(--vvd-accent)]"
                      />
                      <span className={cn(beat.done && "line-through opacity-60")}>{beat.label}</span>
                    </label>
                    <input
                      type="text"
                      value={beat.text}
                      onChange={(e) => handleUpdateBeat(beat.id, { text: e.target.value })}
                      placeholder="Resumo rápido..."
                      className="input-dark mt-1.5 w-full rounded-[var(--vvd-radius-sm)] px-2 py-1 text-[11px]"
                    />
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {inspectorTab === "home" ? (
            <>
          {/* Live "Neste capítulo" Mentions */}
          <section className="vvd-quill-inspector-card space-y-2">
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
                    className="rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)] px-2 py-1 text-[11px] text-[var(--text-secondary)] hover:border-[var(--vvd-accent)] hover:text-[var(--text-primary)]"
                  >
                    +{t.name}
                  </button>
                ))}
              </div>
            ) : null}
          </section>

          <Link
            href={`/c/${campaign.id}/board`}
            target="_blank"
            rel="noopener noreferrer"
            className="vvd-quill-board vvd-quill-inspector-card block"
          >
            <span className="inline-flex items-center gap-1 text-xs font-semibold">
              Moodboard <ArrowUpRight className="h-4 w-4" aria-hidden />
              <span className="sr-only">Abrir quadro da campanha em nova aba</span>
            </span>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {citedEntities.filter((entity) => entity.image).slice(0, 6).map((entity) => (
                <img key={entity.id} src={entity.image!} alt={entity.name} loading="lazy"
                  className="aspect-square w-full rounded-md object-cover" />
              ))}
            </div>
          </Link>

          {/* Chapter Quick Notes */}
          <section className="vvd-quill-inspector-card space-y-2">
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
              placeholder="Anotações rápidas desta cena..."
              className="input-dark w-full resize-y rounded-[var(--vvd-radius-sm)] p-2 text-xs"
            />
          </section>

          {/* Manuscript Metrics */}
          <section className="vvd-quill-inspector-card space-y-1.5 text-xs">
            <p className="font-bold text-[var(--text-primary)]">Métricas</p>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Palavras</span>
              <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                {stats.words}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Leitura</span>
              <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                ~{stats.readingMinutes} min
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Áudio / 3D</span>
              <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                {stats.audioTriggers + stats.sfxTriggers} / {stats.models3d}
              </span>
            </div>
          </section>

          {/* Collapsible 3D Book Cover Mockup */}
          <details className="vvd-quill-inspector-card">
            <summary className="cursor-pointer text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
              Edição da Crônica (Capa 3D)
            </summary>
            <div className="pt-3">
              <BookCover3DMockup
                campaignName={campaign.name}
                system={campaign.system}
                cover={campaign.journalCover}
                compact
              />
            </div>
          </details>
            </>
          ) : null}
        </div>
      </aside>
    </section>
  );
}
