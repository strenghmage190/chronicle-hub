import Link from "next/link";
import { publicGallery } from "@/lib/wiki/narrative";
import { wikiPageProps } from "./WikiAppearancePage";
import { NarrativePrint } from "./blocks/NarrativePrint";
import { FieldAnnotations } from "./WikiAnnotations";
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
        .filter((s) => s.campaignId === article.campaignId && s.isPublished)
        .map((s) => ({
          type: "sessao" as const,
          label: `Sessão ${s.sessionNumber} · ${s.title}`,
          token: `[[sessao:${encodeURIComponent(s.id)}]]`,
          href: `/c/${encodeURIComponent(s.campaignId)}/diary?selected=${encodeURIComponent(s.id)}`,
        })),
      ...(world?.events ?? [])
        .filter((e) => e.campaignId === article.campaignId && e.isVisible)
        .map((e) => ({
          type: "evento" as const,
          label: `Evento · ${e.title}`,
          token: `[[evento:${encodeURIComponent(e.id)}]]`,
          href: `/c/${encodeURIComponent(e.campaignId)}/timeline?selected=${encodeURIComponent(e.id)}`,
        })),
    ],
    [world?.sessions, world?.events, targets, edit, article.campaignId],
  );
  const [expanded, setExpanded] = useState<string[]>([]);
  const [activeVariantId, setActiveVariantId] = useState<string>("main");
  const [compareId, setCompareId] = useState("");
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

  const accounts = [
    { id: "main", name: "Principal", content: primaryParsed.baseText },
    ...primaryParsed.variants,
  ];
  const current = accounts.find((v) => v.id === activeVariantId) ?? accounts[0];
  const compared = accounts.find(
    (v) => v.id === compareId && v.id !== current.id,
  );
  const published =
    kind === "npc"
      ? article.visibilityState === "revealed"
      : article.isVisible === true;
  const images = publicGallery(article.gallery ?? []);
  const linked =
    kind === "npc"
      ? "linkedNpcIds"
      : kind === "location"
        ? "linkedLocationIds"
        : "linkedFactionIds";
  const events = (world?.events ?? [])
    .filter(
      (event) =>
        event.campaignId === article.campaignId &&
        event.isVisible &&
        event[linked]?.includes(article.id),
    )
    .sort((a, b) => a.orderIndex - b.orderIndex);
  const timeline =
    events.length || world?.moreEvents ? (
      <>
        <ol className="border-l-2 border-[var(--accent)] pl-4">
          {events.map((event) => (
            <li key={event.id}>
              <Link
                className="inline-flex min-h-11 items-center gap-2 hover:underline"
                href={`/c/${encodeURIComponent(event.campaignId)}/timeline?selected=${encodeURIComponent(event.id)}`}
              >
                <span className="font-mono-num text-xs">
                  {event.inGameDate}
                </span>
                {event.title}
              </Link>
            </li>
          ))}
        </ol>
        {world?.moreEvents && (
          <button
            type="button"
            className="min-h-11 underline"
            onClick={world.loadMoreEvents}
          >
            Buscar mais eventos
          </button>
        )}
      </>
    ) : null;
  const readingProps = {
    targets,
    references,
    latestPublishedSession,
    screenShareMode,
    isStoryteller: gm,
    onSpotlightImage: spotlight,
    timeline,
    gallery: images.length ? (
      <EntityGallery
        images={images}
        editMode={false}
        onSpotlightImage={spotlight}
      />
    ) : null,
  };
  return (
    <div
      className="min-w-0 space-y-5"
      data-wiki-system={!edit ? system : undefined}
      {...(!edit && wikiPageProps(design))}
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
      {!edit && showPrimary && accounts.length > 1 && (
        <label className="flex flex-wrap items-center gap-2 font-sans text-xs">
          Comparar relatos
          <select
            className="input-dark min-h-11 max-w-full px-2"
            value={compared?.id ?? ""}
            onChange={(event) => setCompareId(event.target.value)}
          >
            <option value="">Somente o relato selecionado</option>
            {accounts
              .filter((v) => v.id !== current.id)
              .map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
          </select>
        </label>
      )}
      {sections[kind].map(([key, label, maxLength, placeholder]) => {
        if (!edit && !sectionVisible(design, key)) return null;
        const rawText = article[key] ?? "";
        const text = !edit && key === primaryKey ? current.content : rawText;
        const comparison = key === primaryKey && compared;
        if (!text.trim() && !edit && hideEmpty && !comparison) return null;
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
          <section
            key={key}
            style={
              edit ? undefined : { marginBlockEnd: decoration[key]?.spacing }
            }
          >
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
              <div
                className={comparison ? "grid gap-5 lg:grid-cols-2" : undefined}
              >
                {(comparison
                  ? [current, comparison]
                  : [{ id: current.id, name: current.name, content: text }]
                ).map((account) => (
                  <div key={account.id} className="min-w-0">
                    {comparison && (
                      <h4 className="font-display [overflow-wrap:anywhere]">
                        {account.name}
                      </h4>
                    )}
                    <MentionText
                      readingTools
                      {...readingProps}
                      text={account.content}
                    />
                    {!preview && !screenShareMode && account.content.trim() && (
                      <NarrativePrint
                        label={article.name + " · " + label}
                        text={account.content}
                        targets={targets}
                        gm={gm}
                        published={published}
                      />
                    )}
                  </div>
                ))}
              </div>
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
            npc={kind === "npc"}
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
