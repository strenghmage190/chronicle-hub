import { useReadingState } from "@/components/layout/ReadingMemory";
import { wikiSearchKey } from "@/lib/wiki/mentions";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { Building, Castle, ChevronDown, ChevronRight, DoorOpen, Flag, Globe, Map, MapPin, Plus, Search, Star, History, X } from "lucide-react";
import { FogSeal } from "@/components/rpg";
import { buildLocationTree, getLocationAncestors, type LocationTreeNode } from "@/lib/wiki/locationHierarchy";
import {
  buildLocationMapHref,
  FACTION_STANDING_META,
  getNpcImpression,
  resolveFactionStanding,
  wikiShelf,
} from "@/lib/wiki/wikiLivingHelpers";
import { type Article, type Kind, type WorldData } from "./worldData";

export const relations = { ally: "Aliado", neutral: "Neutro", hostile: "Hostil", unknown: "Desconhecido" };
export const fogLabels = { hidden: "Oculto", partial: "Parcial", revealed: "Revelado" };
const locationIcons = { world: Globe, region: Map, city: Castle, district: MapPin, building: Building, room: DoorOpen, landmark: Flag };

function readIds(key: string): string[] {
  try {
    const ids: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    if (Array.isArray(ids)) return ids.filter(id => typeof id === "string");
  } catch { /* O acervo continua disponível sem armazenamento local. */ }
  return [];
}

export function WorldIndex({ uid, world, kind, gm, campaignId, screenShareMode = false, selected, select, create, statusLabels }: {
  uid: string; world: WorldData; kind: Kind; gm: boolean; campaignId: string; screenShareMode?: boolean; selected: string | null; select: (id: string) => void;
  create: (parent?: string) => void; statusLabels: Record<string, string>;
}) {
  const reading = "index:" + kind + ":" + screenShareMode + ":";
  const [searchOpen, setSearchOpen] = useReadingState(reading + "searchOpen", false);
  const searchPanelId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [search, setSearch] = useReadingState(reading + "search", "");
  const [relation, setRelation] = useReadingState(reading + "relation", "");
  const [status, setStatus] = useReadingState(reading + "status", "");
  const [fog, setFog] = useReadingState(reading + "fog", "");
  const [faction, setFaction] = useReadingState(reading + "faction", "");
  const [collapsed, setCollapsed] = useReadingState<string[]>(reading + "collapsed", []);
  // Studio remonta o índice ao trocar conta, campanha, papel ou tipo de registro.
  const scope = "chronicle:wiki:" + JSON.stringify([uid, campaignId, gm, kind]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [shelf, setShelf] = useReadingState<"favorites" | "recent" | null>(reading + "shelf", null);
  const [temporary, setTemporary] = useState(false);
  const rows: Article[] = world.articles[kind];
  const opened = !screenShareMode && rows.some(a => a.id === selected && a.campaignId === campaignId) ? selected : null;
  useEffect(() => {
    setFavorites(readIds(scope + ":favorites"));
    setRecent(readIds(scope + ":recent"));
  }, [scope]);
  useEffect(() => {
    if (!opened) return;
    setRecent(prev => prev[0] === opened ? prev : [opened, ...prev.filter(id => id !== opened)].slice(0, 12));
  }, [opened]);
  useEffect(() => {
    if (!recent.length) return;
    try { localStorage.setItem(scope + ":recent", JSON.stringify(recent)); }
    catch { setTemporary(true); }
  }, [scope, recent]);
  function toggleFavorite(id: string) {
    const next = favorites.includes(id) ? favorites.filter(item => item !== id) : [id, ...favorites];
    setFavorites(next);
    try { localStorage.setItem(scope + ":favorites", JSON.stringify(next)); }
    catch { setTemporary(true); }
  }
  const activeShelf = screenShareMode ? null : shelf;
  const query = wikiSearchKey(search.trim());
  const memberCount = (id: string) => world.npcs.filter(n => n.details?.factionId === id || n.details?.secondaryFactionIds?.includes(id)).length;
  const row = (a: Article, prefix?: ReactNode, path?: string) => {
    const picture = a.avatarUrl || a.crestUrl || a.imageUrl;
    const isDeadNpc = kind === "npc" && a.status === "dead";
    const factionName = kind === "npc" && a.factionId
      ? world.factions.find((f) => f.id === a.factionId)?.name
      : undefined;
    const impression = kind === "npc" ? getNpcImpression(a) : "";
    const standing = kind === "faction" ? resolveFactionStanding(a, world.npcs) : null;
    const standingMeta = standing ? FACTION_STANDING_META[standing] : null;
    const subtitle = kind === "faction"
      ? `${memberCount(a.id)} NPCs · ${world.locations.filter(l => l.factionId === a.id || a.territoryLocationIds?.includes(l.id)).length} locais`
      : kind === "npc"
        ? [factionName || a.affiliation, impression].filter(Boolean).join(" · ") || a.roleTitle
        : path || a.district;

    const npcStatusClass = a.status === "dead"
      ? "wiki-pill--dead"
      : a.status === "missing" || a.status === "torpor"
        ? "wiki-pill--missing"
        : "wiki-pill--alive";

    return <div
      key={a.id}
      data-selected={selected === a.id || undefined}
      className="wiki-index-card flex min-w-0 items-center gap-1 border-b border-[var(--border)] px-1"
    >
      {prefix}
      <button type="button" aria-current={selected === a.id || undefined} onClick={() => select(a.id)}
        className="flex min-h-12 min-w-0 flex-1 items-center gap-2.5 rounded-lg p-1.5 text-left">
        {kind !== "location" && <span className={`relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-[var(--hub-radius,8px)] bg-[var(--bg-base)] ${isDeadNpc ? "wiki-portrait--dead" : ""}`}>
          {picture ? <img src={picture} alt="" className="size-full object-cover" /> : a.name.slice(0, 2).toUpperCase()}</span>}
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-1.5">
            <strong title={a.name} className={`block truncate ${kind === "npc" ? "w-full" : ""} ${isDeadNpc ? "wiki-name--dead" : ""}`}>{a.name}</strong>
            {kind === "npc" && a.status ? (
              <span className={`wiki-pill ${npcStatusClass}`}>
                {statusLabels[a.status] ?? a.status}{isDeadNpc ? " ✕" : ""}
              </span>
            ) : null}
            {kind === "npc" && (a.relationship === "ally" || a.relationship === "hostile") ? (
              <span
                data-relation={a.relationship}
                className={`wiki-pill ${a.relationship === "ally" ? "wiki-pill--ally" : "wiki-pill--hostile"}`}
              >
                {relations[a.relationship]}
              </span>
            ) : null}
            {standingMeta ? (
              <span className={`wiki-pill ${standingMeta.pillClass}`}>
                {standingMeta.label}
              </span>
            ) : null}
          </span>
          {subtitle ? <small className="block truncate">{subtitle}</small> : null}
        </span>
        {(!screenShareMode && (gm || a.visibilityState === "partial")) && <FogSeal state={a.visibilityState ?? (a.isVisible ? "revealed" : "hidden")} />}
      </button>
      {!screenShareMode && <button type="button" aria-label={`Favorito · ${a.name}`} aria-pressed={favorites.includes(a.id)}
        title={favorites.includes(a.id) ? "Desafixar e remover dos favoritos" : "Fixar no topo e adicionar aos favoritos"}
        onClick={() => toggleFavorite(a.id)}
        className="grid size-11 shrink-0 place-items-center text-[var(--text-muted)] hover:text-[var(--text-primary)] aria-pressed:text-[var(--accent-muted)]">
        <Star size={16} fill={favorites.includes(a.id) ? "currentColor" : "none"}/>
      </button>}
      {kind === "location" && (
        <Link
          href={buildLocationMapHref(campaignId, a.id, world.pins)}
          className="wiki-map-shortcut shrink-0"
          title={`Ver ${a.name} no mapa`}
        >
          <MapPin size={12} />
          <span className="hidden sm:inline">Ver no Mapa</span>
        </Link>
      )}
      {kind === "location" && gm && <button type="button" className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-raised)] hover:text-[var(--accent)]" aria-label={`Criar sub-local em ${a.name}`} onClick={() => create(a.id)}><Plus size={16} /></button>}
    </div>;
  };
  const treeRow = ({ location, children, depth }: LocationTreeNode): ReactNode => {
    const closed = collapsed.includes(location.id);
    const Icon = locationIcons[location.locationType ?? "landmark"];
    return <div key={location.id}>
      {row(location, <span style={{ paddingLeft: Math.min(depth, 5)*10 }} className="flex items-center gap-1">
        {!!children.length && <button type="button" className="inline-flex items-center gap-0.5 rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]" aria-label={`Sub-locais de ${location.name}`} aria-expanded={!closed}
          onClick={() => setCollapsed(ids => closed ? ids.filter(id => id !== location.id) : [...ids, location.id])}>
          {closed ? <ChevronRight size={14}/> : <ChevronDown size={14}/>}<small>{children.length}</small></button>}<Icon size={15}/></span>)}
      {!closed && children.map(treeRow)}
    </div>;
  };
  const visible = activeShelf ? wikiShelf(rows, activeShelf === "favorites" ? favorites : recent) : rows;
  const filtered = visible.filter(a => wikiSearchKey([a.name, a.roleTitle, a.affiliation, a.district, ...(a.tags ?? [])].join(" ")).includes(query) &&
    (!relation || a.relationship === relation) && (!status || a.status === status) && (!fog || a.visibilityState === fog) && (!faction || a.factionId === faction || a.secondaryFactionIds?.includes(faction)));
  // Preserve a árvore inteira, inclusive quando o favorito é um sub-local recolhido.
  const pinned = screenShareMode || activeShelf ? [] : wikiShelf(filtered, favorites);
  const tree = kind === "location" && !query && !activeShelf;
  const ordered = pinned.length && !tree
    ? [...pinned, ...filtered.filter(a => !favorites.includes(a.id))]
    : filtered;
  function closeSearch() {
    setSearchOpen(false);
    setSearch("");
    setRelation("");
    setStatus("");
    setFog("");
    setFaction("");
    toggleRef.current?.focus();
  }
  return <div data-kind={kind} className="world-index space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-1">
      <h2 className="font-display text-xl">Acervo</h2>
      {!screenShareMode && <div className="ml-auto flex">
        <button type="button" title="Favoritos" aria-label="Favoritos" aria-pressed={shelf === "favorites"}
          className="grid size-11 place-items-center rounded-full aria-pressed:bg-[var(--accent-soft)]"
          onClick={() => setShelf(shelf === "favorites" ? null : "favorites")}><Star size={17}/></button>
        <button type="button" title="Recentes" aria-label="Recentes" aria-pressed={shelf === "recent"}
          className="grid size-11 place-items-center rounded-full aria-pressed:bg-[var(--accent-soft)]"
          onClick={() => setShelf(shelf === "recent" ? null : "recent")}><History size={17}/></button>
      </div>}
      <button ref={toggleRef} type="button" aria-expanded={searchOpen} aria-controls={searchPanelId}
        aria-label={searchOpen ? "Fechar busca e limpar filtros" : "Buscar no acervo"}
        title={searchOpen ? "Fechar busca e limpar filtros" : "Buscar no acervo"}
        onClick={() => searchOpen ? closeSearch() : setSearchOpen(true)}
        className="grid size-11 shrink-0 place-items-center rounded-full border border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]">
        {searchOpen ? <X size={17}/> : <Search size={17}/>}
      </button>
    </div>
    <div id={searchPanelId} hidden={!searchOpen} onKeyDown={e => {
      if (e.key === "Escape") { e.preventDefault(); closeSearch(); }
    }}>
      {searchOpen && <div className="space-y-3">
        <input autoFocus aria-label="Buscar no acervo" type="search" placeholder="Buscar no acervo" value={search} onChange={e => setSearch(e.target.value)} />
        {kind === "npc" && <div className="space-y-2">
          <div className="grid grid-cols-2 gap-1">{Object.entries({ "": "Todos", ally: "Aliados", neutral: "Neutros", hostile: "Hostis" }).map(([id, label]) =>
            <button type="button" key={id} aria-pressed={id===relation} className="min-h-11 rounded-[var(--radius-control)] border border-[var(--border)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] transition aria-pressed:border-[var(--accent)] aria-pressed:bg-[var(--accent)]/15 aria-pressed:text-[var(--accent-muted)]" onClick={() => setRelation(id)}>{label}</button>)}</div>
          <div className="grid grid-cols-2 gap-1.5 [&>select]:min-h-11">
            <select className="h-9 text-xs" aria-label="Filtrar status" value={status} onChange={e=>setStatus(e.target.value)}><option value="">Status</option>{Object.entries(statusLabels).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select>
            {gm && <select className="h-9 text-xs" aria-label="Filtrar névoa" value={fog} onChange={e=>setFog(e.target.value)}><option value="">Névoa</option>{Object.entries(fogLabels).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select>}
            <select className={gm ? "col-span-full text-xs" : "text-xs"} aria-label="Filtrar facção" value={faction} onChange={e=>setFaction(e.target.value)}><option value="">Facção</option>{world.factions.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</select>
          </div></div>}
      </div>}
    </div>
    {activeShelf && <button type="button" className="flex min-h-11 items-center gap-2 text-sm" onClick={() => setShelf(null)}>
      {activeShelf === "favorites" ? "Favoritos" : "Recentes"} · {filtered.length} <X size={14} aria-label="Voltar ao acervo"/>
    </button>}
    {temporary && !screenShareMode && <p role="status">Favoritos e recentes disponíveis apenas nesta tela.</p>}
    {tree && pinned.length > 0 && <div className="flex max-h-32 flex-wrap gap-1 overflow-y-auto" aria-label="Locais fixados" role="group">
      {pinned.map(a => <button type="button" key={a.id} onClick={() => select(a.id)}
        className="flex min-h-11 min-w-0 max-w-full items-center gap-2 px-2 text-sm hover:bg-[var(--bg-raised)]">
        <Star size={15} fill="currentColor" className="shrink-0" aria-hidden="true"/><span className="truncate">{a.name}</span>
      </button>)}
    </div>}
    {tree ? buildLocationTree(world.locations).map(treeRow) :
      ordered.map(a => row(a, null, kind === "location" ? getLocationAncestors(world.locations,a.id).map(p=>p.name).join(" › ") : ""))}
    {!filtered.length && <p className="text-sm text-[var(--text-muted)]">{activeShelf === "favorites" && !visible.length ? "Marque a estrela ao lado de um registro para guardá-lo aqui." : "Nenhum registro encontrado."}</p>}
  </div>;
}
