"use client";

import { useReadingState, useReadingScroll } from "@/components/layout/ReadingMemory";
import { ArrowUpRight, BookOpen, Circle, Clock3, Eye, EyeOff, Link2, LockKeyhole, Pin, Tv, Users, ChevronLeft, ChevronRight, Map as MapIcon, Pencil, Plus, Search } from "lucide-react";
import { LoadFailure } from "@/components/layout/SectionLoading";
import { ShieldSeal } from "@/components/devkit/OrdemShieldSeal";
import { FullscreenButton } from "@/components/shared/StudioFullscreen";
import { defaultWikiLayout, defaultShortcuts, wikiDestinations, type wikiSections, type WikiLayout, type WikiCard } from "@/lib/wiki/homeLayout";
import dynamic from "next/dynamic";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { WikiHomeEditor } from "./WikiHomeEditor";
import Link from "next/link";
import { Fragment, useEffect, useMemo, useState, type ReactNode } from "react";
import { mentionSearch, type WikiMentionTarget } from "@/lib/wiki/mentions";
import { names, routes, referenceSources, type Kind, type useWorldData } from "./worldData";
import { useWikiPins } from "./WikiPins";
import { cardDetails, countReferences, countSecrets } from "./wikiCards";
import { loadDesk, wikiSecretKeys } from "@/lib/firebase/wikiWorkspace";
import { formatFirebaseError } from "@/lib/firebase/auth";
import type { Card } from "./WikiDesk";
import { WikiSessionClocks } from "./WikiSessionClocks";
import { fogLabels } from "./WorldIndex";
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
  index: (prepare: boolean) => ReactNode;
  onProject: (entry: WikiMentionTarget) => void;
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
  base, title, banner, factionLabel, world, shared, canCustomize, index, onProject, category, actions, shortcuts, onCreateFromTemplate,
}: WikiBentoHomeProps) {
  const { campaign, isStoryteller } = useCampaign();
  const gm = isStoryteller && canCustomize && !shared;
  const reading = "wiki:" + category + ":" + shared + ":";
  const [mode, setMode] = useReadingState(reading + "mode", "read");
  const [density, setDensity] = useReadingState(reading + "density", "detail");
  const [npcOnly, filterNpcs] = useReadingState(reading + "npcOnly", false);
  const [clocks, showClocks] = useState(false);
  const prepare = gm && mode === "prepare";
  const session = gm && mode === "session";
  const master = gm && density === "master";
  const pins = useWikiPins(session);
  const [secrets, setSecrets] = useState<Map<string, number>>();
  const [failure, setFailure] = useState("");
  const [attempt, retry] = useState(0);
  const { setCountReferencesActive } = world;
  useEffect(() => {
    if (!master) return;
    let active = true;
    setCountReferencesActive(true);
    setSecrets(undefined);
    setFailure("");
    Promise.all([loadDesk<Card>(campaign.id, undefined, "secret"), wikiSecretKeys(campaign.id)])
      .then(([cards, vault]) => { if (active) setSecrets(countSecrets(cards, vault)); })
      .catch(e => { if (active) setFailure(formatFirebaseError(e)); });
    return () => { active = false; setCountReferencesActive(false); };
  }, [master, campaign.id, setCountReferencesActive, attempt]);
  const references = useMemo(() => master ? countReferences(referenceSources(world), world.targets) : null, [world, master]);
  const [editor, setEditor] = useState<"banner" | "featured" | "layout" | null>(null);
  const [draft, preview] = useState<WikiLayout | null>(null);
  const editing = prepare && !category && editor === "layout" && !!draft;
  const layout = category || shared ? defaultWikiLayout : editing ? draft : world.layout || defaultWikiLayout;
  const bannerHidden = layout.hidden?.includes("banner");
  const links = layout.shortcuts ?? defaultShortcuts;
  const hidden = layout.position === "hidden";
  const [query, setQuery] = useReadingState(reading + "query", "");
  const [slide, setSlide] = useState(0);
  const [limit, setLimit] = useReadingState(reading + "limit", 18);
  const groups = [
    { kind: "npc", label: "NPCs" },
    { kind: "faction", label: factionLabel },
    { kind: "location", label: "Locais" },
  ] as const;
  const entries = useMemo(() => {
    const rows = new Map(Object.entries(world.articles).flatMap(([kind, articles]) =>
      articles.map(row => [kind + ":" + row.id, row] as const)));
    return world.targets.filter(entry => !shared || entry.published).map(entry => ({
      ...entry, ...cardDetails(entry, rows.get(entry.type + ":" + entry.id), gm),
    }));
  }, [world.targets, world.articles, gm, shared]);
  const chosen = entries.filter(entry => entry.rank > 0).sort((a, b) => a.rank - b.rank);
  const filter = session && npcOnly ? "npc" : category;
  const targets = filter ? entries.filter(entry => entry.type === filter) : entries;
  const matches = !layout.hidden?.includes("search") && query.trim() ? mentionSearch(targets, query.trim()) : targets;
  const lists = groups.map(({ kind }) => matches.filter(item => item.type === kind));
  const cards: typeof entries = [];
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
  const catalogue = useReadingScroll<HTMLElement>(reading + "catalog", !pending);
  const indexPane = useReadingScroll<HTMLElement>(reading + "index", !pending);
  const failed = Object.values(world.status).includes("error");

  const toolbar = !editing && (
    <div className={bannerHidden ? "flex flex-wrap justify-end gap-2" : "wiki-banner-actions"}>
      {prepare && !bannerHidden && (
        <button type="button" className="wiki-change-banner world-shortcut" onClick={() => setEditor("banner")}>
          <Pencil size={15} aria-hidden /> Alterar banner
        </button>
      )}
      {prepare && !category && (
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
          {(prepare || !gm) && <details>
            <summary className="world-shortcut cursor-pointer">{shared ? "Tela compartilhada" : "Ferramentas"}</summary>
            {actions}
          </details>}
        </div>
      </>
    ),
    catalog: (
      <>
        {failed && <LoadFailure message="Parte do acervo não pôde ser carregada." retry={world.retry}/>}
        {cards.length === 0 ? (
          <p role="status" className="text-sm text-[var(--text-secondary)]">
            {pending ? "Carregando acervo…" : query.trim() ? "Nenhum verbete encontrado." : "Nenhum verbete disponível."}
          </p>
        ) : (
          <div className="wiki-cards" data-density={density} data-columns={layout.columns}>
            {cards.map(entry => {
              const key = entry.type + ":" + entry.id;
              const pin = {kind: entry.type, id: entry.id, name: entry.name};
              const pinned = pins.has(pin);
              const badge = gm && (prepare || session || master);
              const Fog = entry.state === "hidden" ? LockKeyhole : entry.state === "partial" ? EyeOff : Eye;
              const pinLabel = (pinned ? "Desafixar do Escudo" : "Fixar no Escudo") + " · " + entry.name;
              return <article className="wiki-entry" data-record={entry.type} key={key}>
                <Link href={entry.href} className="wiki-art relative">
                  <Artwork item={entry} />
                  {badge && <span className="wiki-fog" data-state={entry.state}><Fog size={13}/>{fogLabels[entry.state]}</span>}
                  <div className="wiki-caption">
                    <span>{campaign.system === "ordem_paranormal" && <ShieldSeal name={entry.type === "npc" ? "npc" : entry.type === "location" ? "pista" : "credencial"} />}{names[entry.type]}</span>
                    <h2 className="font-display line-clamp-2">{entry.name}</h2>
                  </div>
                </Link>
                {density !== "compact" && <div className="wiki-entry-info">
                  {entry.subtitle && entry.subtitle !== names[entry.type] && <p>{entry.subtitle}</p>}
                  {!!entry.tags.length && <p className="wiki-tags">{entry.tags.join(" · ")}</p>}
                  {master && <div className="wiki-counts">
                    <span title="Referências nos registros carregados"><Link2 size={14}/> {references?.get(key) ?? 0} <span className="sr-only">referências</span></span>
                    <span title="Blocos, segredos da Mesa e nota do Cofre"><LockKeyhole size={13}/> {secrets ? secrets.get(key) ?? 0 : "—"} <span className="sr-only">segredos</span></span>
                  </div>}
                </div>}
                {session && <div className="wiki-quick">
                  <button type="button" aria-pressed={pinned} aria-label={pinLabel} title={pinLabel} onClick={() => pins.toggle(pin)}><Pin size={16}/></button>
                  {entry.state === "revealed" && <button type="button" aria-label={"Projetar na TV · " + entry.name}
                    title="Projetar na TV" onClick={() => onProject(entry)}><Tv size={17}/></button>}
                </div>}
              </article>;
            })}
          </div>
        )}
        {matches.length > cards.length && <button type="button" className="world-shortcut" onClick={() => setLimit(limit + 18)}>Mostrar mais</button>}
        {prepare && shortcuts.length > 0 && (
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
      {prepare && !editing && (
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
      {prepare && editor && editor !== "layout" && (
        <WikiHomeEditor mode={editor} entries={entries} featured={chosen}
          close={() => { setEditor(null); setSlide(0); }} />
      )}
      <div className="wiki-home">
        <header className="wiki-command">
          {gm && <div role="group" aria-label="Modo da Wiki" className="wiki-modes">
            {([["read","Leitura",BookOpen],["prepare","Preparação",Pencil],["session","Sessão",Circle]] as const).map(([id,label,Icon]) =>
              <button key={id} type="button" aria-pressed={mode === id} onClick={() => {
                setMode(id); filterNpcs(false); showClocks(false);
                if (id === "read" && master) setDensity("detail");
              }}><Icon size={id === "session" ? 10 : 15} fill={id === "session" ? "currentColor" : "none"}/>{label}</button>)}
          </div>}
          {session && <div className="wiki-session">
            <button type="button" aria-pressed={npcOnly} onClick={() => filterNpcs(!npcOnly)}><Users size={16}/>Só NPCs</button>
            <button type="button" aria-expanded={clocks} onClick={() => showClocks(!clocks)}><Clock3 size={16}/>Relógios</button>
          </div>}
          <label>Cartões <select value={density} onChange={e => setDensity(e.target.value)}>
            <option value="compact">Compacto</option>
            <option value="detail">Detalhado</option>
            {gm && <option value="master">Mestre</option>}
          </select></label>
        </header>
        {session && clocks && <WikiSessionClocks campaign={campaign.id}/>}
        {session && pins.error && <p role="alert">Não foi possível acessar os itens fixados neste navegador.</p>}
        {master && failure && <p role="alert">{failure} <button type="button" className="world-shortcut" onClick={() => retry(v => v + 1)}>Tentar novamente</button></p>}
        <div className="wiki-layout" data-position={layout.position}>
          {hidden || layout.position === "top" ? null : category && !shared ? (
            <aside ref={indexPane} className="wiki-index chronicle-scroll" aria-label="Índice da Wiki">{index(prepare)}</aside>
          ) : feature}
          <section ref={catalogue} className="wiki-catalog chronicle-scroll" aria-label="Acervo da campanha">
            {bannerHidden && toolbar}
            {(prepare || !gm) && layout.hidden?.includes("search") && <div>{actions}</div>}
            {blocks}
          </section>
        </div>
      </div>
    </>
  );
}
