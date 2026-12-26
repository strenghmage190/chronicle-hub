"use client";

import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  Eraser,
  Eye,
  EyeOff,
  Highlighter,
  Paintbrush,
  PanelLeftClose,
  PanelLeftOpen,
  PenTool,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Trash2,
  UserCheck,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { MentionText } from "@/components/wiki/MentionText";
import {
  buildJournalPages,
  getDefaultJournalCover,
  type JournalPageItem,
  type JournalPageSection,
} from "@/lib/diary/inkStrokeSimplify";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { updateCampaignSettings } from "@/lib/firebase/campaigns";
import {
  clearJournalPageAnnotations,
  saveJournalPageAnnotations,
  subscribeJournalAnnotations,
} from "@/lib/firebase/journalAnnotations";
import { cn } from "@/lib/utils";
import type {
  CampaignFaction,
  CampaignLocation,
  JournalCoverConfig,
  JournalInkStroke,
  NpcComposite,
  SessionEntry,
  TimelineEvent,
} from "@/lib/v5/types";
import { buildCampaignMentionTargets } from "@/lib/wiki/mentions";
import { JournalCompanionRail } from "./JournalCompanionRail";
import { JournalCoverModal } from "./JournalCoverModal";
import { JournalInkLayer, type InkToolMode } from "./JournalInkLayer";

interface LoreJournalBookProps {
  sessions: SessionEntry[];
  events: TimelineEvent[];
  npcs: NpcComposite[];
  factions: CampaignFaction[];
  locations: CampaignLocation[];
  isStoryteller: boolean;
}

const SECTION_TABS: Array<{ id: JournalPageSection; numeral: string; label: string }> = [
  { id: "cover", numeral: "I", label: "Capa" },
  { id: "toc", numeral: "II", label: "Sumário" },
  { id: "sessions", numeral: "III", label: "Sessões" },
  { id: "events", numeral: "IV", label: "Marcos" },
  { id: "npcs", numeral: "V", label: "Personagens" },
  { id: "world", numeral: "VI", label: "Mundo" },
];

type BookDockMode = "read" | "annotate" | "style" | "export";

const INK_COLORS = [
  { label: "Tinta Preta", value: "#1a1612" },
  { label: "Carmesim / Selo", value: "#9e1b32" },
  { label: "Azul Cobalto", value: "#1d4ed8" },
  { label: "Âmbar Marca-Texto", value: "#d97706" },
];

export function LoreJournalBook({
  sessions,
  events,
  npcs,
  factions,
  locations,
  isStoryteller,
}: LoreJournalBookProps) {
  const { user } = useAuth();
  const { campaign, member } = useCampaign();
  const { pushToast } = useToast();

  const [playerPreview, setPlayerPreview] = useState(false);
  const effectiveStoryteller = isStoryteller && !playerPreview;

  const pages = useMemo(
    () =>
      buildJournalPages({
        campaignId: campaign.id,
        campaignName: campaign.name,
        sessions,
        events,
        npcs,
        factions,
        locations,
        isStoryteller: effectiveStoryteller,
      }),
    [campaign.id, campaign.name, sessions, events, npcs, factions, locations, effectiveStoryteller]
  );

  const mentionTargets = useMemo(
    () => buildCampaignMentionTargets(campaign.id, npcs, factions, locations),
    [campaign.id, npcs, factions, locations]
  );

  const bookRef = useRef<HTMLDivElement>(null);
  const [twoPages, setTwoPages] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);
  const [annotationsByPage, setAnnotationsByPage] = useState<Record<string, JournalInkStroke[]>>({});
  const [draftByPage, setDraftByPage] = useState<Record<string, JournalInkStroke[]>>({});
  const [toolMode, setToolMode] = useState<InkToolMode>("read");
  const [inkColor, setInkColor] = useState(INK_COLORS[0].value);
  const [showInk, setShowInk] = useState(true);
  const [savingInk, setSavingInk] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [coverModalOpen, setCoverModalOpen] = useState(false);
  const [railOpen, setRailOpen] = useState(true);
  const [chapterRailCollapsed, setChapterRailCollapsed] = useState(false);
  const [dockMode, setDockMode] = useState<BookDockMode>("read");

  useEffect(() => {
    const unsub = subscribeJournalAnnotations(campaign.id, setAnnotationsByPage);
    return () => unsub();
  }, [campaign.id]);

  useEffect(() => {
    const book = bookRef.current;
    if (!book) return;
    const observer = new ResizeObserver(([entry]) => {
      setTwoPages(entry.contentRect.width >= 640);
    });
    observer.observe(book);
    return () => observer.disconnect();
  }, []);

  const lastPageIndex = pages.length - 1;
  const currentPageIndex = Math.min(pageIndex, lastPageIndex);
  const firstVisibleIndex = twoPages ? currentPageIndex - (currentPageIndex % 2) : currentPageIndex;
  const firstPage = pages[firstVisibleIndex];
  const nextPage = twoPages ? pages[firstVisibleIndex + 1] : undefined;
  const pageStep = twoPages ? 2 : 1;
  const canGoBack = firstVisibleIndex > 0;
  const canGoForward = firstVisibleIndex + pageStep <= lastPageIndex;

  const coverConfig: JournalCoverConfig = useMemo(
    () => campaign.journalCover ?? getDefaultJournalCover(campaign.name, campaign.system),
    [campaign.journalCover, campaign.name, campaign.system]
  );

  const turnPage = (direction: -1 | 1) => {
    setPageIndex((index) => {
      const current = Math.min(index, lastPageIndex);
      const start = twoPages ? current - (current % 2) : current;
      const next = start + direction * pageStep;
      return next >= 0 && next <= lastPageIndex ? next : current;
    });
  };

  const handleBookKeyDown = (ev: KeyboardEvent<HTMLElement>) => {
    const target = ev.target as Element;
    if (!ev.currentTarget.contains(target) || target.closest("input, textarea, select, [contenteditable], [role='dialog']")) return;
    if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return;
    ev.preventDefault();
    turnPage(ev.key === "ArrowLeft" ? -1 : 1);
  };

  const jumpToPage = (index: number) => {
    setPageIndex(Math.max(0, Math.min(lastPageIndex, index)));
  };

  const jumpToSection = (section: JournalPageSection) => {
    const idx = pages.findIndex((p) => p.section === section);
    if (idx >= 0) jumpToPage(idx);
  };

  const getPageStrokes = (pageKey: string): JournalInkStroke[] =>
    draftByPage[pageKey] ?? annotationsByPage[pageKey] ?? [];

  const dirtyPageKeys = Object.keys(draftByPage);

  const handleSaveInk = async () => {
    if (!user?.uid || dirtyPageKeys.length === 0) return;
    setSavingInk(true);
    try {
      await Promise.all(
        dirtyPageKeys.map((pageKey) =>
          saveJournalPageAnnotations(campaign.id, pageKey, draftByPage[pageKey] ?? [], user.uid)
        )
      );
      setDraftByPage({});
      pushToast({ title: "Anotações salvas no grimório", variant: "success" });
    } catch (err) {
      pushToast({
        title: "Erro ao salvar anotações",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setSavingInk(false);
    }
  };

  const handleUndoPage = (pageKey: string) => {
    const current = getPageStrokes(pageKey);
    if (current.length === 0) return;
    setDraftByPage((prev) => ({
      ...prev,
      [pageKey]: current.slice(0, -1),
    }));
  };

  const handleClearPage = async (pageKey: string) => {
    setDraftByPage((prev) => ({ ...prev, [pageKey]: [] }));
    if (isStoryteller) {
      try {
        await clearJournalPageAnnotations(campaign.id, pageKey);
        setDraftByPage((prev) => {
          const copy = { ...prev };
          delete copy[pageKey];
          return copy;
        });
      } catch (err) {
        pushToast({
          title: "Erro ao limpar página",
          description: formatFirebaseError(err),
          variant: "error",
        });
      }
    }
  };

  const handleSaveCover = async (nextCover: JournalCoverConfig) => {
    await updateCampaignSettings(campaign.id, { journalCover: nextCover });
    pushToast({ title: "Capa do livro atualizada", variant: "success" });
  };

  const handleDownloadBookPdf = async () => {
    setExportingPdf(true);
    try {
      const { buildBookPdfBytes } = await import("@/lib/export/editorialPdf");
      const mergedAnnotations = { ...annotationsByPage, ...draftByPage };
      const bytes = await buildBookPdfBytes({
        campaignName: campaign.name,
        system: campaign.system,
        cover: coverConfig,
        pages,
        annotationsByPage: mergedAnnotations,
      });
      const slug =
        campaign.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/gi, "-")
          .replace(/^-|-$/g, "") || "grimorio";
      const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${slug}-livro.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      pushToast({ title: "PDF do Livro gerado!", variant: "success" });
    } catch (err) {
      pushToast({
        title: "Erro ao gerar PDF do Livro",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setExportingPdf(false);
    }
  };

  const renderPageContent = (page: JournalPageItem, side: "left" | "right") => {
    if (page.section === "cover") {
      return (
        <div
          key={page.pageKey}
          className="vvd-book-cover-card"
          data-material={coverConfig.material}
          style={{
            backgroundColor: coverConfig.color,
            borderColor: coverConfig.trimColor,
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <span
              className="rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest"
              style={{
                border: `1px solid ${coverConfig.trimColor}`,
                color: coverConfig.trimColor,
              }}
            >
              {coverConfig.material} · {coverConfig.clasp}
            </span>
            {isStoryteller ? (
              <button
                type="button"
                onClick={() => setCoverModalOpen(true)}
                className="inline-flex items-center gap-1 rounded bg-black/45 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-black/65"
              >
                <Paintbrush className="h-3 w-3" />
                Editar Capa
              </button>
            ) : null}
          </div>

          <div
            className="my-auto border-y py-8 text-center"
            style={{ borderColor: `${coverConfig.trimColor}80` }}
          >
            <h2 className="font-display text-2xl font-bold tracking-wide sm:text-3xl">
              {coverConfig.title}
            </h2>
            {coverConfig.subtitle ? (
              <p className="mt-2 text-xs uppercase tracking-[0.18em] opacity-85">
                {coverConfig.subtitle}
              </p>
            ) : null}
          </div>

          <div className="flex items-center justify-between text-[11px] opacity-75">
            <span>{pages.length} páginas registradas</span>
            <span>Pág. {page.pageNumber}</span>
          </div>
        </div>
      );
    }

    return (
      <article key={page.pageKey} className="vvd-book-page flex flex-col justify-between" data-side={side}>
        <JournalInkLayer
          strokes={getPageStrokes(page.pageKey)}
          visible={showInk}
          toolMode={toolMode}
          activeColor={inkColor}
          authorUid={user?.uid ?? "anon"}
          authorName={member?.displayName ?? "Membro"}
          onChange={(next) =>
            setDraftByPage((prev) => ({
              ...prev,
              [page.pageKey]: next,
            }))
          }
        />

        <div className="relative z-10 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/15 pb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest opacity-70">
              {page.sectionLabel}
            </span>
            {page.badge ? (
              <span className="rounded border border-black/20 bg-black/5 px-2 py-0.5 text-[10px] font-semibold">
                {page.badge}
              </span>
            ) : null}
          </div>

          <header>
            <h3 className="font-display text-lg font-bold leading-snug sm:text-xl">
              {page.title}
            </h3>
            {page.subtitle ? (
              <p className="mt-0.5 text-xs font-medium opacity-75">{page.subtitle}</p>
            ) : null}
          </header>

          {page.section === "toc" ? (
            <ul className="space-y-1.5 pt-1 text-xs">
              {pages.slice(2, 22).map((entry, i) => (
                <li key={entry.pageKey}>
                  <button
                    type="button"
                    onClick={() => jumpToPage(i + 2)}
                    className="flex min-h-11 w-full items-baseline justify-between gap-2 border-b border-dotted border-black/20 py-1 text-left hover:opacity-75"
                  >
                    <span className="min-w-0 font-semibold">
                      {entry.sectionLabel}: {entry.title}
                    </span>
                    <span className="font-mono-num shrink-0 text-[11px] opacity-70">
                      {entry.pageNumber}
                    </span>
                  </button>
                </li>
              ))}
              {pages.length > 22 ? (
                <li className="pt-1 text-[11px] italic opacity-70">
                  + {pages.length - 22} páginas adicionais nas abas laterais.
                </li>
              ) : null}
            </ul>
          ) : (
            <div className="space-y-3 text-sm leading-relaxed">
              {page.imageUrl ? (
                <figure className="overflow-hidden rounded border border-black/20 bg-black/5 p-1">
                  <img
                    src={page.imageUrl}
                    alt={page.title}
                    className="max-h-44 w-full rounded-sm object-cover"
                    loading="lazy"
                  />
                </figure>
              ) : null}
              {page.body ? (
                <MentionText
                  text={page.body}
                  targets={mentionTargets}
                  isStoryteller={effectiveStoryteller}
                  className="text-sm leading-relaxed"
                />
              ) : null}
              {page.meta && page.meta.length > 0 ? (
                <ul className="space-y-1 rounded border border-black/15 bg-black/[0.04] p-2.5 text-xs">
                  {page.meta.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              ) : null}
              {page.entityHref ? (
                <Link
                  href={page.entityHref}
                  className="inline-flex items-center gap-1 text-xs font-semibold underline underline-offset-2"
                >
                  Abrir verbete completo
                </Link>
              ) : null}
            </div>
          )}
        </div>

        <footer className="relative z-10 mt-6 flex items-center justify-between border-t border-black/15 pt-2 text-[11px] opacity-70">
          <span>{campaign.name}</span>
          <div className="flex items-center gap-2">
            {toolMode !== "read" ? (
              <>
                <button
                  type="button"
                  onClick={() => handleUndoPage(page.pageKey)}
                  title="Desfazer último traço"
                  className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-black/10"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => void handleClearPage(page.pageKey)}
                  title="Limpar página"
                  className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-black/10"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </>
            ) : null}
            <span>Pág. {page.pageNumber}</span>
          </div>
        </footer>
      </article>
    );
  };

  const handleDockModeChange = (nextMode: BookDockMode) => {
    setDockMode(nextMode);
    if (nextMode === "read") {
      setToolMode("read");
    } else if (nextMode === "annotate" && toolMode === "read") {
      setToolMode("pen");
    }
  };

  return (
    <section className="space-y-4 pb-20" aria-label="Diário de Lore em Livro" onKeyDown={handleBookKeyDown}>
      <div className={cn("grid grid-cols-1 gap-4", railOpen && "xl:grid-cols-[minmax(0,1fr)_300px]")}>
        <div className="flex min-w-0 flex-col gap-3 sm:flex-row">
          <nav
            aria-label="Capítulos do Livro"
            className={cn(
              "flex flex-wrap gap-1.5 sm:shrink-0 sm:flex-col",
              chapterRailCollapsed ? "sm:w-12" : "sm:w-32"
            )}
          >
            <button
              type="button"
              onClick={() => setChapterRailCollapsed((v) => !v)}
              aria-label={chapterRailCollapsed ? "Expandir capítulos" : "Recolher capítulos"}
              title={chapterRailCollapsed ? "Expandir capítulos" : "Recolher capítulos"}
              className="btn-ghost-glass hidden min-h-11 items-center justify-center rounded-[var(--radius-control)] px-2 text-xs text-[var(--text-secondary)] sm:inline-flex"
            >
              {chapterRailCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            </button>

            {SECTION_TABS.map((tab) => {
              const isActive = firstPage.section === tab.id || nextPage?.section === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-active={isActive ? "true" : undefined}
                  aria-current={isActive ? "page" : undefined}
                  aria-label={`${tab.numeral} — ${tab.label}`}
                  title={`${tab.numeral} — ${tab.label}`}
                  onClick={() => jumpToSection(tab.id)}
                  className={cn(
                    "vvd-book-tab inline-flex min-h-11 items-center gap-2 px-2.5 py-2 text-left text-xs font-semibold",
                    chapterRailCollapsed && "sm:justify-center sm:px-0"
                  )}
                >
                  <span className="font-mono-num text-[11px] opacity-70">{tab.numeral}</span>
                  <span className={cn("truncate", chapterRailCollapsed && "sm:hidden")}>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          <div ref={bookRef} className="vvd-book-shell min-w-0 flex-1 p-2 sm:p-3">
            <div className="vvd-book-spread" data-spread={twoPages ? "double" : "single"}>
              {renderPageContent(firstPage, "left")}
              {nextPage && renderPageContent(nextPage, "right")}
              {twoPages && !nextPage && <div className="vvd-book-page" data-side="right" aria-hidden />}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => turnPage(-1)}
                disabled={!canGoBack}
                className="btn-ghost-glass inline-flex min-h-11 items-center gap-1 rounded-[var(--radius-control)] px-2 text-xs font-semibold disabled:opacity-40 sm:px-3"
              >
                <ChevronLeft className="h-4 w-4" />
                Anterior
              </button>

              <span aria-live="polite" className="font-mono-num text-center text-xs text-[var(--text-secondary)]">
                {nextPage ? `${firstPage.pageNumber}–${nextPage.pageNumber}` : firstPage.pageNumber} / {pages.length}
              </span>

              <button
                type="button"
                onClick={() => turnPage(1)}
                disabled={!canGoForward}
                className="btn-ghost-glass inline-flex min-h-11 items-center gap-1 rounded-[var(--radius-control)] px-2 text-xs font-semibold disabled:opacity-40 sm:px-3"
              >
                Próxima
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {railOpen ? (
          <JournalCompanionRail
            campaignId={campaign.id}
            system={campaign.system}
            userUid={user?.uid ?? ""}
            isStoryteller={effectiveStoryteller}
            currentPageKey={firstPage.pageKey}
            currentPageTitle={firstPage.title}
            currentPageBody={[firstPage.body, nextPage?.body].filter(Boolean).join("\n")}
            mentionTargets={mentionTargets}
          />
        ) : null}
      </div>

      {/* Floating Bottom Dock (estilo Quill) */}
      <div
        role="toolbar"
        aria-label="Controles do Grimório"
        className="sticky bottom-3 z-20 mx-auto flex w-fit max-w-full flex-col items-center gap-2"
      >
        {dockMode === "annotate" ? (
          <div className="vvd-surface flex flex-wrap items-center justify-center gap-1.5 rounded-[var(--radius-card)] border border-[var(--vvd-border)] bg-[var(--vvd-surface)]/95 p-2 shadow-lg backdrop-blur-md">
            {(
              [
                { id: "pen", label: "Caneta", icon: PenTool },
                { id: "highlighter", label: "Marca-texto", icon: Highlighter },
                { id: "eraser", label: "Borracha", icon: Eraser },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={toolMode === t.id}
                  onClick={() => setToolMode(t.id)}
                  className={cn(
                    "inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] border px-2.5 text-xs font-semibold",
                    toolMode === t.id
                      ? "border-[var(--vvd-accent)] bg-[var(--vvd-accent)] text-[var(--vvd-accent-ink)]"
                      : "border-[var(--vvd-border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)]"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {t.label}
                </button>
              );
            })}

            {toolMode === "pen" || toolMode === "highlighter" ? (
              <div className="flex items-center gap-1 pl-1">
                {INK_COLORS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    aria-label={c.label}
                    aria-pressed={inkColor === c.value}
                    onClick={() => setInkColor(c.value)}
                    className={cn(
                      "grid size-11 place-items-center rounded-[var(--radius-control)] border",
                      inkColor === c.value ? "border-current" : "border-transparent"
                    )}
                  >
                    <span aria-hidden="true" className="size-5 rounded-full border border-current" style={{ backgroundColor: c.value }} />
                  </button>
                ))}
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => setShowInk((v) => !v)}
              aria-pressed={showInk}
              className="btn-ghost-glass inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 text-xs font-medium"
            >
              {showInk ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              {showInk ? "Tinta visível" : "Tinta oculta"}
            </button>

            {dirtyPageKeys.length > 0 ? (
              <button
                type="button"
                disabled={savingInk}
                onClick={() => void handleSaveInk()}
                className="btn-accent inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] px-3 text-xs font-semibold"
              >
                <Save className="h-3.5 w-3.5" />
                {savingInk ? "Salvando..." : `Salvar Tinta (${dirtyPageKeys.length})`}
              </button>
            ) : null}
          </div>
        ) : null}

        {dockMode === "style" ? (
          <div className="vvd-surface flex flex-wrap items-center justify-center gap-2 rounded-[var(--radius-card)] border border-[var(--vvd-border)] bg-[var(--vvd-surface)]/95 p-2 shadow-lg backdrop-blur-md">
            {isStoryteller ? (
              <button
                type="button"
                onClick={() => setCoverModalOpen(true)}
                className="btn-ghost-glass inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 text-xs font-medium"
              >
                <Paintbrush className="h-3.5 w-3.5" />
                Capa do Grimório
              </button>
            ) : null}
            <button
              type="button"
              aria-pressed={railOpen}
              onClick={() => setRailOpen((v) => !v)}
              className="btn-ghost-glass inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 text-xs font-medium"
            >
              <UserCheck className="h-3.5 w-3.5" />
              {railOpen ? "Ocultar Painel Lateral" : "Mostrar Painel Lateral"}
            </button>
          </div>
        ) : null}

        {dockMode === "export" ? (
          <div className="vvd-surface flex flex-wrap items-center justify-center gap-2 rounded-[var(--radius-card)] border border-[var(--vvd-border)] bg-[var(--vvd-surface)]/95 p-2 shadow-lg backdrop-blur-md">
            {isStoryteller ? (
              <button
                type="button"
                aria-pressed={playerPreview}
                onClick={() => setPlayerPreview((v) => !v)}
                className={cn(
                  "btn-ghost-glass inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 text-xs font-medium",
                  playerPreview && "border-[var(--vvd-accent)] text-[var(--vvd-accent)]"
                )}
              >
                <Eye className="h-3.5 w-3.5" />
                {playerPreview ? "Visão Jogador (Ativa)" : "Ver como Jogador"}
              </button>
            ) : null}
            <button
              type="button"
              disabled={exportingPdf}
              onClick={() => void handleDownloadBookPdf()}
              className="btn-accent inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] px-3 text-xs font-semibold disabled:opacity-45"
            >
              <Download className="h-3.5 w-3.5" />
              {exportingPdf ? "Gerando PDF..." : "Baixar PDF"}
            </button>
          </div>
        ) : null}

        <div
          role="radiogroup"
          aria-label="Modo do Grimório"
          className="vvd-surface flex flex-wrap items-center justify-center gap-1 rounded-full border border-[var(--vvd-border)] bg-[var(--vvd-surface)]/95 p-1.5 shadow-lg backdrop-blur-md"
        >
          {(
            [
              { id: "read", label: "Ler", icon: BookOpen },
              { id: "annotate", label: "Anotar", icon: PenTool },
              { id: "style", label: "Estilo", icon: SlidersHorizontal },
              { id: "export", label: "Exportar", icon: Download },
            ] as const
          ).map((mode) => {
            const Icon = mode.icon;
            const checked = dockMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                role="radio"
                aria-checked={checked}
                onClick={() => handleDockModeChange(mode.id)}
                className={cn(
                  "inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors",
                  checked
                    ? "bg-[var(--vvd-accent)] text-[var(--vvd-accent-ink)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {mode.label}
              </button>
            );
          })}
          {dirtyPageKeys.length > 0 && dockMode !== "annotate" ? (
            <button
              type="button"
              disabled={savingInk}
              onClick={() => void handleSaveInk()}
              className="btn-accent inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-xs font-semibold"
            >
              <Save className="h-3.5 w-3.5" />
              {savingInk ? "Salvando..." : `Salvar (${dirtyPageKeys.length})`}
            </button>
          ) : null}
        </div>
      </div>

      <JournalCoverModal
        open={coverModalOpen}
        onClose={() => setCoverModalOpen(false)}
        campaignName={campaign.name}
        system={campaign.system}
        initialCover={coverConfig}
        onSave={handleSaveCover}
      />
    </section>
  );
}
