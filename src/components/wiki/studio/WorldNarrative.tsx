import {FieldAnnotations} from "./WikiAnnotations";
import { useContext, useRef, useMemo, useState } from "react";
import { templatesFor } from "./worldTemplates";
import { MentionText } from "../MentionText";
import dynamic from "next/dynamic";
import { EntityGallery } from "./EntityGallery";
import type { EntityGalleryImage } from "@/lib/v5/types";
import { WorldContext, type Article, type Kind } from "./worldData";
import type { StoryReference } from "./wikiEditor";
import { mentionToken, type WikiMentionTarget } from "@/lib/wiki/mentions";
import { extractVariantsFromText } from "@/lib/wiki/wikiBlocks";
import { getSystemWikiLabels } from "@/lib/systems/catalog";
import type { CampaignSystem } from "@/lib/systems/types";
import { WikiSoundLibrary } from "./WikiSoundLibrary";
import { wikiStyle, sectionVisible } from "@/lib/wiki/wikiStyle";
import { cn } from "@/lib/utils";

type NarrativeKey =
  | "publicBio"
  | "appearance"
  | "personality"
  | "motivations"
  | "description"
  | "atmosphere"
  | "rules"
  | "hooks"
  | "philosophy";
type Section = [NarrativeKey, string, number, string?];
const RichWikiEditor = dynamic(
  () => import("./RichWikiEditor").then((m) => m.RichWikiEditor),
  {
    loading: () => <div className="min-h-24" aria-busy="true" />,
  },
);

export function WorldNarrative({
  article,
  createNpc,
  kind,
  edit,
  preview = false,
  separateGallery = false,
  gm,
  change,
  targets,
  system,
  spotlight,
  latestPublishedSession = 0,
  screenShareMode = false,
  onOpenSecret,
  onRestrict,
  sectionOrder = [],
  hideEmpty = true,
}: {
  createNpc?: (name: string) => Promise<string | null>;
  article: Article;
  kind: Kind;
  edit: boolean;
  preview?: boolean;
  separateGallery?: boolean;
  gm: boolean;
  change: (p: Partial<Article>) => void;
  targets: WikiMentionTarget[];
  system: CampaignSystem;
  spotlight?: (url: string, caption: string) => void;
  latestPublishedSession?: number;
  screenShareMode?: boolean;
  onRestrict?: (img: EntityGalleryImage) => void;
  onOpenSecret?: () => void;
  sectionOrder?: string[];
  hideEmpty?: boolean;
}) {
  const world = useContext(WorldContext);
  const gallery = useRef<HTMLDivElement>(null);
  const references = useMemo<StoryReference[]>(
    () => [
      ...(edit
        ? targets.map((t) => ({
            type: t.type,
            label: t.name,
            token: mentionToken(t),
          }))
        : []),
      ...(world?.sessions ?? [])
        .filter((s) => s.isPublished)
        .map((s) => ({
          type: "sessao" as const,
          label: `Sessão ${s.sessionNumber} · ${s.title}`,
          token: `[[sessao:${encodeURIComponent(s.id)}]]`,
          href: `/c/${encodeURIComponent(s.campaignId)}/diary?selected=${encodeURIComponent(s.id)}`,
        })),
      ...(world?.events ?? [])
        .filter((e) => e.isVisible)
        .map((e) => ({
          type: "evento" as const,
          label: `Evento · ${e.title}`,
          token: `[[evento:${encodeURIComponent(e.id)}]]`,
          href: `/c/${encodeURIComponent(e.campaignId)}/timeline?selected=${encodeURIComponent(e.id)}`,
        })),
    ],
    [world?.sessions, world?.events, targets, edit],
  );
  const [expanded, setExpanded] = useState<string[]>([]);
  const [activeVariantId, setActiveVariantId] = useState<string>("main");
  const preset = templatesFor(system, kind).find((t) =>
    t.tags.some((tag) => article.tags?.includes(tag)),
  );
  const sections: Record<Kind, Section[]> = {
    npc: [
      ["publicBio", "Biografia pública", 25000],
      ["appearance", "Aparência física", 5000],
      [
        "personality",
        "Personalidade, voz e trejeitos",
        5000,
        "Como soa a voz? O que denuncia o nervosismo?",
      ],
      [
        "motivations",
        "Motivações, objetivos e ganchos",
        5000,
        "O que deseja agora? O que teme perder?",
      ],
    ],
    location: [
      ["description", "Descrição", 25000],
      ["atmosphere", "Atmosfera sensorial", 5000],
      ["rules", getSystemWikiLabels(system).locationRulesLabel, 3000],
      ["hooks", "Ganchos e rumores", 5000],
    ],
    faction: [["philosophy", "Filosofia e história", 25000]],
  };

  const design = wikiStyle(article.wikiStyle);
  const decoration = design.sections ?? {};
  const showPrimary =
    edit ||
    sectionVisible(
      design,
      kind === "npc"
        ? "publicBio"
        : kind === "location"
          ? "description"
          : "philosophy",
    );
  const primaryKey: NarrativeKey =
    kind === "npc"
      ? "publicBio"
      : kind === "location"
        ? "description"
        : "philosophy";
  const order = Array.from(
    new Set([...sectionOrder, ...sections[kind].map(([key]) => key)]),
  );
  sections[kind].sort(([a], [b]) => order.indexOf(a) - order.indexOf(b));
  const primaryParsed = useMemo(
    () => extractVariantsFromText(article[primaryKey] ?? ""),
    [article, primaryKey],
  );

  return (
    <div
      className="min-w-0 space-y-5"
      data-wiki-system={!edit ? system : undefined}
      data-wiki-texture={
        !edit && design.texture !== "theme" ? design.texture : undefined
      }
      style={
        edit
          ? undefined
          : ({
              "--wiki-intensity": (design.intensity ?? 100) + "%",
              "--wiki-marker": design.color || undefined,
              "--wiki-body":
                design.font === "sans"
                  ? "var(--font-inter)"
                  : design.font === "mono"
                    ? "var(--font-jetbrains)"
                    : design.font === "display"
                      ? "var(--font-display)"
                      : undefined,
              "--wiki-leading": design.leading
                ? design.leading / 100
                : undefined,
              "--wiki-size": design.fontSize
                ? design.fontSize + "px"
                : undefined,
              ...(design.palette && {
                backgroundColor: design.palette.paper,
                color: design.palette.ink,
                padding: "1rem",
                "--text-primary": design.palette.ink,
                "--text-secondary": design.palette.ink,
                "--text-muted": design.palette.ink,
                "--bg-surface": design.palette.paper,
                "--bg-raised": design.palette.paper,
              }),
            } as React.CSSProperties)
      }
    >
      {!edit && kind === "npc" && article.quote?.trim() && (
        <blockquote className="rounded-xl border-l-2 border-[var(--accent)] bg-[var(--bg-raised)]/40 px-4 py-3 text-sm italic text-[var(--text-secondary)]">
          “{article.quote.trim()}”
        </blockquote>
      )}
      {!edit && showPrimary && primaryParsed.variants.length > 0 ? (
        <div
          className="vvd-variant-tabs"
          role="tablist"
          aria-label="Variantes do registro"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeVariantId === "main"}
            onClick={() => setActiveVariantId("main")}
            className={cn(
              "min-h-11 rounded-[var(--vvd-radius-sm)] border px-3 text-xs font-semibold transition",
              activeVariantId === "main"
                ? "border-[var(--vvd-accent)] bg-[var(--vvd-accent-soft)] text-[var(--text-primary)]"
                : "border-[var(--vvd-border-subtle)] bg-[var(--vvd-surface)] text-[var(--text-secondary)]",
            )}
          >
            Principal
          </button>
          {primaryParsed.variants.map((variant) => (
            <button
              key={variant.id}
              type="button"
              role="tab"
              aria-selected={activeVariantId === variant.id}
              onClick={() => setActiveVariantId(variant.id)}
              className={cn(
                "min-h-11 rounded-[var(--vvd-radius-sm)] border px-3 text-xs font-semibold transition",
                activeVariantId === variant.id
                  ? "border-[var(--vvd-accent)] bg-[var(--vvd-accent-soft)] text-[var(--text-primary)]"
                  : "border-[var(--vvd-border-subtle)] bg-[var(--vvd-surface)] text-[var(--text-secondary)]",
              )}
            >
              {variant.name}
            </button>
          ))}
        </div>
      ) : null}
      {sections[kind].map(([key, label, maxLength, placeholder]) => {
        if (!edit && !sectionVisible(design, key)) return null;
        const rawText = article[key] ?? "";
        const text =
          !edit && key === primaryKey && primaryParsed.variants.length > 0
            ? activeVariantId === "main"
              ? primaryParsed.baseText
              : (primaryParsed.variants.find((v) => v.id === activeVariantId)
                  ?.content ?? primaryParsed.baseText)
            : rawText;
        if (!text.trim() && !edit && hideEmpty) return null;
        if (
          edit &&
          key !== primaryKey &&
          !text &&
          !expanded.includes(key) &&
          !preset?.sections.includes(key)
        )
          return (
            <button
              type="button"
              key={key}
              className="studio-add"
              onClick={() => setExpanded((v) => [...v, key])}
            >
              + Adicionar seção · {label}
            </button>
          );
        return (
          <section key={key}>
            <h3
              className="studio-heading"
              style={
                decoration[key]?.color
                  ? {
                      borderInlineStart: "3px solid " + decoration[key]?.color,
                      paddingInlineStart: "0.6rem",
                    }
                  : undefined
              }
            >
              {decoration[key]?.icon && (
                <span aria-hidden="true">{decoration[key]?.icon} </span>
              )}
              {label}
            </h3>
            {edit && gm && !screenShareMode && <FieldAnnotations field={key} />}
            {edit ? (
              <RichWikiEditor
                references={references}
                onOpenGallery={() => {
                  gallery.current?.focus();
                  gallery.current?.scrollIntoView({ block: "nearest" });
                }}
                onOpenSecret={gm && !screenShareMode ? onOpenSecret : undefined}
                createNpc={createNpc}
                value={rawText}
                onChange={(v) => change({ [key]: v })}
                targets={targets}
                system={system}
                maxLength={maxLength}
                placeholder={placeholder}
              />
            ) : (
              <MentionText
                readingTools
                references={references}
                text={text}
                targets={targets}
                onSpotlightImage={spotlight}
                latestPublishedSession={latestPublishedSession}
                isStoryteller={gm}
                screenShareMode={screenShareMode}
              />
            )}
          </section>
        );
      })}
      {!preview && (
        <WikiSoundLibrary
          key={article.id}
          article={article}
          change={change}
          edit={edit}
        />
      )}
      {!preview && !separateGallery && (edit || !!article.gallery?.length) && (
        <div tabIndex={-1} ref={gallery}>
          <EntityGallery
            key={article.id}
            portraitUrl={
              kind === "npc"
                ? article.avatarUrl
                : kind === "faction"
                  ? article.crestUrl
                  : article.imageUrl
            }
            onRestrict={gm && !screenShareMode ? onRestrict : undefined}
            onSetCover={(coverUrl) => change({ coverUrl })}
            onSetAvatar={(url) =>
              change({
                [kind === "npc"
                  ? "avatarUrl"
                  : kind === "faction"
                    ? "crestUrl"
                    : "imageUrl"]: url,
              })
            }
            images={article.gallery ?? []}
            editMode={edit}
            onChange={(gallery) => change({ gallery })}
            onSpotlightImage={spotlight}
          />
        </div>
      )}
    </div>
  );
}
