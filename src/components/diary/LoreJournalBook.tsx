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
  PenTool,
  RotateCcw,
  Save,
  Trash2,
  UserCheck,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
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

const SECTION_TABS: Array<{ id: JournalPageSection; label: string }> = [
  { id: "cover", label: "Capa" },
  { id: "toc", label: "Sumário" },
  { id: "sessions", label: "Sessões" },
  { id: "events", label: "Marcos" },
  { id: "npcs", label: "Personagens" },
  { id: "world", label: "Mundo" },
];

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

  const [spreadIndex, setSpreadIndex] = useState(0);
  const [singlePageOffset, setSinglePageOffset] = useState<0 | 1>(0);
  const [annotationsByPage, setAnnotationsByPage] = useState<Record<string, JournalInkStroke[]>>({});
  const [draftByPage, setDraftByPage] = useState<Record<string, JournalInkStroke[]>>({});
  const [toolMode, setToolMode] = useState<InkToolMode>("read");
  const [inkColor, setInkColor] = useState(INK_COLORS[0].value);
  const [showInk, setShowInk] = useState(true);
  const [savingInk, setSavingInk] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [coverModalOpen, setCoverModalOpen] = useState(false);
  const [railOpen, setRailOpen] = useState(false);

  useEffect(() => {
    const unsub = subscribeJournalAnnotations(campaign.id, setAnnotationsByPage);
    return () => unsub();
  }, [campaign.id]);

  const maxSpread = Math.max(0, Math.ceil(pages.length / 2) - 1);
  const clampedSpread = Math.min(spreadIndex, maxSpread);
  const leftPage = pages[clampedSpread * 2] ?? pages[0];
  const rightPage = pages[clampedSpread * 2 + 1] ?? null;

  const coverConfig: JournalCoverConfig = useMemo(
    () => campaign.journalCover ?? getDefaultJournalCover(campaign.name, campaign.system),
    [campaign.journalCover, campaign.name, campaign.system]
  );

  const goPrev = useCallback(() => {
    setSpreadIndex((idx) => Math.max(0, idx - 1));
    setSinglePageOffset(0);
  }, []);

  const goNext = useCallback(() => {
    setSpreadIndex((idx) => Math.min(maxSpread, idx + 1));
    setSinglePageOffset(0);
  }, [maxSpread]);

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      const target = ev.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
        return;
      }
      if (ev.key === "ArrowLeft") goPrev();
      if (ev.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goPrev, goNext]);

  const jumpToPage = (pageIndex: number) => {
    const safeIdx = Math.max(0, Math.min(pages.length - 1, pageIndex));
    setSpreadIndex(Math.floor(safeIdx / 2));
    setSinglePageOffset((safeIdx % 2) as 0 | 1);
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
      <article className="vvd-book-page flex flex-col justify-between" data-side={side}>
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
                    className="flex w-full items-baseline justify-between gap-2 border-b border-dotted border-black/20 py-1 text-left hover:opacity-75"
                  >
                    <span className="truncate font-semibold">
                      {entry.sectionLabel}: {entry.title}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] opacity-70">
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

  const activeSinglePage = (singlePageOffset === 1 && rightPage ? rightPage : leftPage) ?? leftPage;

  return (
    <section className="space-y-4" aria-label="Diário de Lore em Livro">
      {/* Barra de Ferramentas do Livro & Caneta */}
      <div className="vvd-surface flex flex-wrap items-center justify-between gap-2 rounded-[var(--vvd-radius)] border border-[var(--vvd-border)] bg-[var(--vvd-surface)] p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "read", label: "Leitura", icon: BookOpen },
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
                  "inline-flex min-h-10 items-center gap-1.5 rounded-[var(--radius-control)] border px-2.5 text-xs font-semibold",
                  toolMode === t.id
                    ? "border-[var(--vvd-accent)] bg-[var(--vvd-accent)] text-[var(--accent-foreground)]"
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
                  onClick={() => setInkColor(c.value)}
                  className={cn(
                    "h-6 w-6 rounded-full border-2",
                    inkColor === c.value ? "scale-110 border-white" : "border-black/40 opacity-80"
                  )}
                  style={{ backgroundColor: c.value }}
                />
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowInk((v) => !v)}
            className="btn-ghost-glass inline-flex min-h-10 items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 text-xs font-medium"
          >
            {showInk ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            {showInk ? "Tinta visível" : "Tinta oculta"}
          </button>

          {dirtyPageKeys.length > 0 ? (
            <button
              type="button"
              disabled={savingInk}
              onClick={() => void handleSaveInk()}
              className="btn-accent inline-flex min-h-10 items-center gap-1.5 rounded-[var(--radius-control)] px-3 text-xs font-semibold"
            >
              <Save className="h-3.5 w-3.5" />
              {savingInk ? "Salvando..." : `Salvar Tinta (${dirtyPageKeys.length})`}
            </button>
          ) : null}

          {isStoryteller ? (
            <button
              type="button"
              aria-pressed={playerPreview}
              onClick={() => setPlayerPreview((v) => !v)}
              className={cn(
                "btn-ghost-glass inline-flex min-h-10 items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 text-xs font-medium",
                playerPreview && "border-[var(--vvd-accent)] text-[var(--vvd-accent)]"
              )}
            >
              <Eye className="h-3.5 w-3.5" />
              {playerPreview ? "Visão Jogador (Ativa)" : "Ver como Jogador"}
            </button>
          ) : null}

          <button
            type="button"
            aria-pressed={railOpen}
            onClick={() => setRailOpen((v) => !v)}
            className="btn-ghost-glass inline-flex min-h-10 items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 text-xs font-medium"
          >
            <UserCheck className="h-3.5 w-3.5" />
            Ficha Lateral
          </button>

          <button
            type="button"
            disabled={exportingPdf}
            onClick={() => void handleDownloadBookPdf()}
            className="btn-ghost-glass inline-flex min-h-10 items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 text-xs font-semibold disabled:opacity-45"
          >
            <Download className="h-3.5 w-3.5 text-[var(--vvd-accent)]" />
            {exportingPdf ? "Gerando PDF..." : "Baixar PDF"}
          </button>
        </div>
      </div>

      {/* Área Principal: Livro + Abas Laterais + Mini-Ficha Opcional */}
      <div className={cn("grid grid-cols-1 gap-4", railOpen && "xl:grid-cols-[1fr_280px]")}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
          <div className="vvd-book-shell flex-1 p-2 sm:p-3">
            {/* Desktop 2 páginas */}
            <div className="hidden lg:block">
              <div className="vvd-book-spread">
                {renderPageContent(leftPage, "left")}
                {rightPage ? (
                  renderPageContent(rightPage, "right")
                ) : (
                  <div className="vvd-book-page flex items-center justify-center text-xs opacity-50" data-side="right">
                    Fim do volume registrado até aqui.
                  </div>
                )}
              </div>
            </div>

            {/* Mobile / Tablet 1 página (375px safe) */}
            <div className="lg:hidden">
              <div className="vvd-book-spread">
                {renderPageContent(activeSinglePage, "left")}
              </div>
            </div>

            {/* Paginação */}
            <div className="mt-3 flex items-center justify-between gap-2 px-1">
              <button
                type="button"
                onClick={() => {
                  if (singlePageOffset === 1) {
                    setSinglePageOffset(0);
                  } else {
                    goPrev();
                  }
                }}
                disabled={clampedSpread === 0 && singlePageOffset === 0}
                className="btn-ghost-glass inline-flex min-h-10 items-center gap-1 rounded-[var(--radius-control)] px-3 text-xs font-semibold disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Anterior
              </button>

              <span className="text-xs font-medium text-[var(--text-secondary)]">
                Folha {clampedSpread + 1} de {maxSpread + 1}
              </span>

              <button
                type="button"
                onClick={() => {
                  if (singlePageOffset === 0 && rightPage && window.innerWidth < 1024) {
                    setSinglePageOffset(1);
                  } else {
                    goNext();
                  }
                }}
                disabled={clampedSpread >= maxSpread && (!rightPage || singlePageOffset === 1)}
                className="btn-ghost-glass inline-flex min-h-10 items-center gap-1 rounded-[var(--radius-control)] px-3 text-xs font-semibold disabled:opacity-40"
              >
                Próxima
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Abas físicas coloridas na borda */}
          <nav
            aria-label="Capítulos do Livro"
            className="flex flex-wrap gap-1.5 sm:w-28 sm:flex-col sm:justify-start"
          >
            {SECTION_TABS.map((tab) => {
              const isActive =
                leftPage.section === tab.id || rightPage?.section === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-active={isActive ? "true" : undefined}
                  onClick={() => jumpToSection(tab.id)}
                  className="vvd-book-tab min-h-10 px-3 py-2 text-left text-xs font-semibold"
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {railOpen ? (
          <JournalCompanionRail
            campaignId={campaign.id}
            system={campaign.system}
            userUid={user?.uid ?? ""}
            isStoryteller={effectiveStoryteller}
          />
        ) : null}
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
