"use client";

import { ArrowUpRight, ChevronLeft, ChevronRight, Map as MapIcon, Pencil, Plus, Search } from "lucide-react";
import { FullscreenButton } from "@/components/shared/StudioFullscreen";
import { defaultWikiLayout, defaultShortcuts, wikiDestinations, type wikiSections, type WikiLayout, type WikiCard } from "@/lib/wiki/homeLayout";
import dynamic from "next/dynamic";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { WikiHomeEditor } from "./WikiHomeEditor";
import Link from "next/link";
import { Fragment, useMemo, useState, type ReactNode } from "react";
import { mentionSearch, type WikiMentionTarget } from "@/lib/wiki/mentions";
import { names, routes, type Kind, type useWorldData } from "./worldData";
import type { WorldTemplate } from "./worldTemplates";

const WikiLayoutEditor = dynamic(() => import("./WikiLayoutEditor"));

interface WikiBentoHomeProps {
  base: string;
  title: string;
  banner?: string | null;
  factionLabel: string;
  world: ReturnType<typeof useWorldData>;
  shared: boolean;
  canCustomize: boolean;
  index: ReactNode;
  category: Kind | null;
  actions: ReactNode;
  shortcuts: WorldTemplate[];
  onCreateFromTemplate: (template: WorldTemplate) => void;
}

function Artwork({ item }: { item: WikiMentionTarget }) {
  return item.image ? (
    <img src={item.image} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
  ) : (
    <span aria-hidden className="wiki-monogram font-display">{item.name.slice(0, 1)}</span>
  );
}

export function CustomCard({ card, base }: { card: WikiCard; base: string }) {
  if (card.hidden) return null;
  if (card.heading) return <h2 className="font-display border-b border-[var(--border)] pb-2 text-xl font-bold [overflow-wrap:anywhere]">{card.title}</h2>;
  const content = (
    <>
      {card.image && <img src={card.image} alt="" loading="lazy" className="max-h-56 w-full object-cover" />}
      <div className="space-y-1 p-3">
        <h2 className="font-display text-lg font-bold">{card.title} {card.link && <ArrowUpRight className="inline" size={16} />}</h2>
        {card.text && <p className="whitespace-pre-wrap text-sm">{card.text}</p>}
      </div>
    </>
  );
  return (
    <article className="wiki-custom" data-width={card.width}>
      {!card.link ? content : card.link.startsWith("https://") ? (
        <a href={card.link} target="_blank" rel="noopener noreferrer">{content}</a>
      ) : <Link href={base + "/" + card.link}>{content}</Link>}
    </article>
  );
}

export function WikiBentoHome({
  base, title, banner, factionLabel, world, shared, canCustomize, index, category, actions, shortcuts, onCreateFromTemplate,
}: WikiBentoHomeProps) {
  const { campaign } = useCampaign();
  const [editor, setEditor] = useState<"banner" | "featured" | "layout" | null>(null);
  const [draft, preview] = useState<WikiLayout | null>(null);
  const editing = canCustomize && !category && editor === "layout" && !!draft;
  const layout = category ? defaultWikiLayout : editing ? draft : world.layout || defaultWikiLayout;
  const bannerHidden = layout.hidden?.includes("banner");
  const links = layout.shortcuts ?? defaultShortcuts;
  const hidden = layout.position === "hidden";
  const [query, setQuery] = useState("");
  const [slide, setSlide] = useState(0);
  const [limit, setLimit] = useState(18);
  const groups = [
    { kind: "npc", label: "NPCs" },
    { kind: "faction", label: factionLabel },
    { kind: "location", label: "Locais" },
  ] as const;
  const entries = useMemo(() => {
    const media = {
      npc: new Map(world.npcs.map(n => [n.id, { cover: n.details?.coverUrl, rank: n.wikiRank }])),
      faction: new Map(world.factions.map(f => [f.id, { cover: f.coverUrl, rank: f.wikiRank }])),
      location: new Map(world.locations.map(l => [l.id, { cover: l.coverUrl, rank: l.wikiRank }])),
    };
    return world.targets.filter(entry => !shared || entry.published).map(entry => {
      const info = media[entry.type].get(entry.id);
      return { ...entry, image: info?.cover || entry.image, rank: info?.rank ?? 0 };
    });
  }, [world.targets, world.npcs, world.factions, world.locations, shared]);
  const chosen = entries.filter(entry => entry.rank > 0).sort((a, b) => a.rank - b.rank);
  const targets = category ? entries.filter(entry => entry.type === category) : entries;
  const matches = !layout.hidden?.includes("search") && query.trim() ? mentionSearch(targets, query.trim()) : targets;
  const lists = groups.map(({ kind }) => matches.filter(item => item.type === kind));
  const cards: WikiMentionTarget[] = [];
  // Intercale as categorias para que muitos NPCs não escondam os locais.
  const rows = Math.max(...lists.map(list => list.length));
  for (let row = 0; row < rows && cards.length < limit; row++) {
    for (const list of lists) {
      const entry = list[row];
      if (entry && cards.length < limit) {
        cards.push(entry);
      }
    }
  }
  const featured = (!category && chosen.length ? chosen : cards).slice(0, 6);
  const current = slide % (featured.length || 1);
  const item = featured[current];
  const pending = Object.values(world.status).includes("loading");
  const failed = Object.values(world.status).includes("error");

  const toolbar = !editing && (
    <div className={bannerHidden ? "flex flex-wrap justify-end gap-2" : "wiki-banner-actions"}>
      {canCustomize && !bannerHidden && (
        <button type="button" className="wiki-change-banner world-shortcut" onClick={() => setEditor("banner")}>
          <Pencil size={15} aria-hidden /> Alterar banner
        </button>
      )}
      {canCustomize && !category && (
        <button type="button" className="world-shortcut" disabled={!world.layout} onClick={() => { preview(layout); setEditor("layout"); }}>
          <Pencil size={15} aria-hidden /> Editar layout
        </button>
      )}
      <FullscreenButton className="world-shortcut" />
    </div>
  );
  const sections: Partial<Record<keyof typeof wikiSections, ReactNode>> = {
    banner: (
      <div className="wiki-banner">
        {banner && <img src={banner} className="size-full object-cover" alt="" />}
        {toolbar}
        <nav className="wiki-links" aria-label="Ferramentas da campanha">
          {((category && !shared) || hidden) && !layout.shortcuts && <Link href={base + "/map"}>Mapa</Link>}
          {links.map(key => <Link key={key} href={base + "/" + key}>{wikiDestinations[key]}</Link>)}
        </nav>
      </div>
    ),
    title: <h1 className="font-display text-3xl font-bold [overflow-wrap:anywhere]">{title}</h1>,
    search: (
      <>
        <div className="world-search relative">
          <Search size={16} className="pointer-events-none absolute top-1/2 left-2 -translate-y-1/2" aria-hidden />
          <input type="search" className="min-h-11" value={query}
            aria-label="Buscar na Wiki" placeholder={category ? "Buscar nesta categoria…" : "Buscar em toda a Wiki…"}
            onChange={e => { setQuery(e.target.value); setSlide(0); setLimit(18); }} />
        </div>
        <div className="wiki-tools">
          <nav aria-label="Categorias da Wiki" className="wiki-categories">
            <Link href={base + "/npcs"} aria-current={!category ? "page" : undefined}>Tudo</Link>
            {groups.map(({ kind, label }) => (
              <Link key={kind} href={base + "/" + routes[kind] + "?index=1"}
                aria-current={category === kind ? "page" : undefined}>{label}</Link>
            ))}
          </nav>
          <details>
            <summary className="world-shortcut cursor-pointer">{shared ? "Tela compartilhada" : "Ferramentas"}</summary>
            {actions}
          </details>
        </div>
      </>
    ),
    catalog: (
      <>
        {failed && <p role="alert">Parte do acervo não pôde ser carregada.</p>}
        {cards.length === 0 ? (
          <p role="status" className="text-sm text-[var(--text-secondary)]">
            {pending ? "Carregando acervo…" : query.trim() ? "Nenhum verbete encontrado." : "Nenhum verbete disponível."}
          </p>
        ) : (
          <div className="wiki-cards" data-columns={layout.columns}>
            {cards.map(entry => (
              <Link key={entry.href} href={entry.href} className="wiki-art relative">
                <Artwork item={entry} />
                <ArrowUpRight className="absolute top-2 right-2 rounded-full bg-[var(--bg-base)] p-1" size={24} aria-hidden />
                <div className="wiki-caption">
                  <span>{names[entry.type]}</span>
                  <h2 className="font-display line-clamp-2">{entry.name}</h2>
                </div>
              </Link>
            ))}
          </div>
        )}
        {matches.length > cards.length && <button type="button" className="world-shortcut" onClick={() => setLimit(limit + 18)}>Mostrar mais</button>}
        {shortcuts.length > 0 && (
          <details>
            <summary className="min-h-11 cursor-pointer text-sm">Criar a partir de um modelo</summary>
            <div className="flex flex-wrap gap-2">
              {shortcuts.map(t => <button key={t.title} type="button" className="world-shortcut" onClick={() => onCreateFromTemplate(t)}>
                <Plus size={14} />{t.title}
              </button>)}
            </div>
          </details>
        )}
      </>
    ),
  };

  const feature = (
    <section className="wiki-feature" aria-label="Destaques da Wiki">
      <div className="wiki-corner">
        <span className="font-display truncate font-bold">{title}</span>
        <Link href={base + "/map"} className="world-shortcut"><MapIcon size={16} /> Mapa</Link>
      </div>
      {item ? (
        <>
          <Link href={item.href} className="wiki-art absolute inset-0">
            <Artwork item={item} />
            <div className="wiki-caption" aria-live="polite">
              <span>{names[item.type]}</span>
              <h2 className="font-display line-clamp-2">{item.name}</h2>
            </div>
          </Link>
          {featured.length > 1 && (
            <>
              <button type="button" className="wiki-turn left-3" aria-label="Destaque anterior"
                onClick={() => setSlide((current + featured.length - 1) % featured.length)}>
                <ChevronLeft size={20} />
              </button>
              <button type="button" className="wiki-turn right-3" aria-label="Próximo destaque"
                onClick={() => setSlide((current + 1) % featured.length)}>
                <ChevronRight size={20} />
              </button>
              <div className="wiki-dots" aria-hidden>
                {featured.map((entry, i) => <i key={entry.href} data-current={i === current} />)}
              </div>
            </>
          )}
        </>
      ) : (
        <span aria-hidden className="wiki-monogram font-display">{title.slice(0, 1)}</span>
      )}
      {canCustomize && !editing && (
        <button type="button" className="wiki-pick world-shortcut" disabled={pending || failed}
          onClick={() => setEditor("featured")}>
          <Pencil size={15} aria-hidden /> Escolher destaques
        </button>
      )}
    </section>
  );
  if (editing) return (
    <div className="wiki-home">
      <WikiLayoutEditor campaignId={campaign.id} layout={layout} setLayout={preview} sections={sections}
        feature={feature} base={base} close={() => { preview(null); setEditor(null); }} />
    </div>
  );

  const blocks = layout.blocks.map((block, i) => typeof block === "string"
    ? <Fragment key={block}>{!layout.hidden?.includes(block) && sections[block]}</Fragment>
    : <CustomCard key={i} base={base} card={block} />);
  if (layout.position === "top") blocks.splice(layout.featuredIndex ?? 0, 0, <Fragment key="featured">{feature}</Fragment>);

  return (
    <>
      {canCustomize && editor && editor !== "layout" && (
        <WikiHomeEditor mode={editor} entries={entries} featured={chosen}
          close={() => { setEditor(null); setSlide(0); }} />
      )}
      <div className="wiki-home">
        <div className="wiki-layout" data-position={layout.position}>
          {hidden || layout.position === "top" ? null : category && !shared ? (
            <aside className="wiki-index chronicle-scroll" aria-label="Índice da Wiki">{index}</aside>
          ) : feature}
          <section className="wiki-catalog chronicle-scroll" aria-label="Acervo da campanha">
            {bannerHidden && toolbar}
            {layout.hidden?.includes("search") && <div>{actions}</div>}
            {blocks}
          </section>
        </div>
      </div>
    </>
  );
}
