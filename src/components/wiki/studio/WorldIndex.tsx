import { useId, useRef, useState, type ReactNode } from "react";
import { Building, Castle, ChevronDown, ChevronRight, DoorOpen, Flag, Globe, Map, MapPin, Plus, Search, X } from "lucide-react";
import { FogSeal } from "@/components/rpg";
import { buildLocationTree, getLocationAncestors, type LocationTreeNode } from "@/lib/wiki/locationHierarchy";
import { type Article, type Kind, type WorldData } from "./worldData";

export const relations = { ally: "Aliado", neutral: "Neutro", hostile: "Hostil", unknown: "Desconhecido" };
export const fogLabels = { hidden: "Oculto", partial: "Parcial", revealed: "Revelado" };
const marks = { ally: "bg-emerald-400", neutral: "bg-zinc-400", hostile: "bg-red-400", unknown: "bg-violet-400" };
const locationIcons = { world: Globe, region: Map, city: Castle, district: MapPin, building: Building, room: DoorOpen, landmark: Flag };

export function WorldIndex({ world, kind, gm, selected, select, create, statusLabels }: {
  world: WorldData; kind: Kind; gm: boolean; selected: string | null; select: (id: string) => void;
  create: (parent?: string) => void; statusLabels: Record<string, string>;
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const searchPanelId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [search, setSearch] = useState("");
  const [relation, setRelation] = useState("");
  const [status, setStatus] = useState("");
  const [fog, setFog] = useState("");
  const [faction, setFaction] = useState("");
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const query = search.trim().toLocaleLowerCase();
  const memberCount = (id: string) => world.npcs.filter(n => n.details?.factionId === id || n.details?.secondaryFactionIds?.includes(id)).length;
  const row = (a: Article, prefix?: ReactNode, path?: string) => {
    const picture = a.avatarUrl || a.crestUrl || a.imageUrl;
    const subtitle = kind === "faction" ? `${memberCount(a.id)} NPCs · ${world.locations.filter(l => l.factionId === a.id || a.territoryLocationIds?.includes(l.id)).length} locais`
      : path || a.roleTitle || a.affiliation || a.district;
    return <div key={a.id} className="flex min-w-0 items-center border-b border-[var(--border)]">
      {prefix}
      <button type="button" aria-current={selected === a.id || undefined} onClick={() => select(a.id)}
        className="flex min-h-12 min-w-0 flex-1 items-center gap-2 rounded-lg p-1.5 text-left hover:bg-[var(--bg-raised)] aria-current:bg-[var(--bg-raised)]">
        {kind !== "location" && <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg bg-[var(--bg-base)]">
          {picture ? <img src={picture} alt="" className="size-full object-cover" /> : a.name.slice(0, 1)}</span>}
        <span className="min-w-0 flex-1"><strong className="block truncate">{a.name}</strong><small className="block truncate">{subtitle}</small></span>
        {a.relationship && <span data-relation={a.relationship} title={relations[a.relationship]} className={`size-2 shrink-0 rounded-full ${marks[a.relationship]}`} />}
        {(gm || a.visibilityState === "partial") && <FogSeal state={a.visibilityState ?? (a.isVisible ? "revealed" : "hidden")} />}
      </button>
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
  const rows: Article[] = world.articles[kind];
  const filtered = rows.filter(a => [a.name, a.roleTitle, a.affiliation, a.district, ...(a.tags ?? [])].join(" ").toLowerCase().includes(query) &&
    (!relation || a.relationship === relation) && (!status || a.status === status) && (!fog || a.visibilityState === fog) && (!faction || a.factionId === faction || a.secondaryFactionIds?.includes(faction)));
  function closeSearch() {
    setSearchOpen(false);
    setSearch("");
    setRelation("");
    setStatus("");
    setFog("");
    setFaction("");
    toggleRef.current?.focus();
  }
  return <div className="world-index space-y-3">
    <div className="flex items-center justify-between gap-2">
      <h2 className="font-display text-xl">Acervo</h2>
      <button ref={toggleRef} type="button" aria-expanded={searchOpen} aria-controls={searchPanelId}
        aria-label={searchOpen ? "Fechar busca e limpar filtros" : "Buscar no acervo"}
        title={searchOpen ? "Fechar busca e limpar filtros" : "Buscar no acervo"}
        onClick={() => searchOpen ? closeSearch() : setSearchOpen(true)}
        className="grid size-10 shrink-0 place-items-center rounded-full border border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]">
        {searchOpen ? <X size={17}/> : <Search size={17}/>}
      </button>
    </div>
    <div id={searchPanelId} hidden={!searchOpen} onKeyDown={e => {
      if (e.key === "Escape") { e.preventDefault(); closeSearch(); }
    }}>
      {searchOpen && <div className="space-y-3">
        <input autoFocus aria-label="Buscar no acervo" type="search" placeholder="Buscar no acervo" value={search} onChange={e => setSearch(e.target.value)} />
        {kind === "npc" && <div className="space-y-2">
          <div className="flex gap-1 overflow-x-auto">{Object.entries({ "": "Todos", ally: "Aliados", neutral: "Neutros", hostile: "Hostis" }).map(([id, label]) =>
            <button type="button" key={id} aria-pressed={id===relation} className="rounded-full border border-[var(--border)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] transition aria-pressed:border-[var(--accent)] aria-pressed:bg-[var(--accent)]/15 aria-pressed:text-[var(--accent)]" onClick={() => setRelation(id)}>{label}</button>)}</div>
          <div className={`grid gap-1.5 ${gm ? "grid-cols-3" : "grid-cols-2"}`}>
            <select className="h-9 text-xs" aria-label="Filtrar status" value={status} onChange={e=>setStatus(e.target.value)}><option value="">Status</option>{Object.entries(statusLabels).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select>
            {gm && <select className="h-9 text-xs" aria-label="Filtrar névoa" value={fog} onChange={e=>setFog(e.target.value)}><option value="">Névoa</option>{Object.entries(fogLabels).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select>}
            <select className="h-9 text-xs" aria-label="Filtrar facção" value={faction} onChange={e=>setFaction(e.target.value)}><option value="">Facção</option>{world.factions.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</select>
          </div></div>}
      </div>}
    </div>
    {kind === "location" && !query ? buildLocationTree(world.locations).map(treeRow) :
      filtered.map(a => row(a, null, kind === "location" ? getLocationAncestors(world.locations,a.id).map(p=>p.name).join(" › ") : ""))}
    {!filtered.length && <p className="text-sm text-[var(--text-muted)]">Nenhum registro encontrado.</p>}
  </div>;
}
