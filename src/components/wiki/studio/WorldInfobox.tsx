import { FactionRoster } from "./NightDossiers";
import Link from "next/link";
import { EntityLinkPicker } from "./EntityLinkPicker";
import { type Article, type Kind, type WorldData, routes } from "./worldData";
import { relations, fogLabels } from "./WorldIndex";
import { LOCATION_TYPE_LABELS, wouldCreateLocationCycle } from "@/lib/wiki/locationHierarchy";
import { getSystemWikiLabels } from "@/lib/systems/catalog";
import type { CampaignSystem } from "@/lib/systems/types";
import {
  extractStandingFromTags,
  FACTION_STANDING_META,
  resolveFactionStanding,
  withFactionStandingTag,
  type FactionStanding,
} from "@/lib/wiki/wikiLivingHelpers";

export function WorldInfobox({ a, kind, world, edit, gm, base, change, create, system, statusLabels }: {
  a: Article; kind: Kind; world: WorldData; edit: boolean; gm: boolean; base: string; system: CampaignSystem;
  statusLabels: Record<string,string>; change: (p: Partial<Article>)=>void; create: (kind: Kind,name: string)=>Promise<string|null>;
}) {
  const labels = getSystemWikiLabels(system);
  const nightRoster = system === "vtm_v5" && kind === "faction" && !edit;
  const field = (key: keyof Article, label: string, maxLength = 120) => {
    const value = String(a[key] ?? "");
    return edit ? <label>{label}<input value={value} maxLength={maxLength} onChange={e=>change({[key]:e.target.value})}/></label>
      : value && <div><small>{label}</small><p>{value}</p></div>;
  };
  const choice = (key: keyof Article,label: string,options: Record<string,string>) => {
    const value=String(a[key] ?? "");
    return edit ? <label>{label}<select value={value} onChange={e=>change({[key]:e.target.value})}>
      {!value && <option value="">Selecionar</option>}{Object.entries(options).map(([k,l])=><option key={k} value={k}>{l}</option>)}</select></label>
      : options[value] && <div><small>{label}</small><p>{options[value]}</p></div>;
  };
  const refs = (target: Kind, ids: string[], label: string, color = "") => {
    const found = world.articles[target].filter(x=>ids.includes(x.id));
    return found.length > 0 && <section><small>{label}</small><div className="flex flex-wrap gap-1">{found.map(x=><Link key={x.id}
      href={`${base}/${routes[target]}?selected=${encodeURIComponent(x.id)}`} className={`studio-ref ${color}`}>
      {"avatarUrl" in x && x.avatarUrl && <img alt="" src={x.avatarUrl} className="size-7 rounded-full object-cover"/>}{x.name}</Link>)}</div></section>;
  };
  const picker = (key: keyof Article, target: Kind,label: string,multiple=false,color="") => {
    const value=a[key];
    const ids:string[]=Array.isArray(value) ? value.filter((x): x is string=>typeof x==="string") : typeof value==="string" ? [value] : [];
    const options = world.articles[target].filter(x => !(target === kind && x.id === a.id) &&
      (key !== "parentLocationId" || !wouldCreateLocationCycle(world.locations,a.id,x.id))).map(x=>({id:x.id,label:x.name}));
    return edit ? <EntityLinkPicker label={label} options={options} selectedIds={ids} multiple={multiple}
      onChange={next=>change({[key]:multiple ? next : next[0] ?? null})} onQuickCreate={name=>create(target,name)}/> : refs(target,ids,label,color);
  };
  const pins=world.pins.filter(p=>kind === "location" ? p.locationId===a.id : kind==="npc" ? p.npcId===a.id : p.factionId===a.id);
  const subMap=a.linkedSubMapId || pins.find(p=>p.subMapId)?.subMapId;
  const profileLabels = system.startsWith("vtm") ? ["Geração","Senhor","Ressonância","Máscara"] :
    system==="assimilacao" ? ["Geração","Instintos e aptidões","Infecção e comportamento"] :
    system==="ordem_paranormal" ? ["Organização","Afinidade ou elemento","Condição mental"] : [];
  return <aside className={`infobox rounded-xl border border-[var(--border)] bg-[var(--bg-raised)]/40 p-4 ${kind === "npc" ? "npc-summary" : "space-y-4"}`}>
    {kind==="npc" ? <>
      {choice("status","Status",statusLabels)}{choice("relationship","Relação",relations)}
      {gm && choice("visibilityState","Névoa",fogLabels)}
      {field("roleTitle","Cargo")}{field("affiliation",labels.affiliationLabel)}
      {profileLabels.map(label=>edit ? <label key={label}>{label}<input maxLength={120} value={a.systemProfile?.[label] ?? ""}
        onChange={e=>change({systemProfile:{...a.systemProfile,[label]:e.target.value}})}/></label>
        : a.systemProfile?.[label] && <div key={label}><small>{label}</small><p>{a.systemProfile[label]}</p></div>)}
      {picker("factionId","faction",labels.groupLabel)}{picker("secondaryFactionIds","faction","Facções secundárias",true)}
      {picker("locationId","location",labels.locationLabel)}{picker("frequentLocationIds","location","Locais frequentados",true)}
      {refs("location",world.locations.filter(l=>l.controllerNpcId===a.id).map(l=>l.id),"Locais controlados")}
    </> : <>
      {gm && edit && <label><input type="checkbox" checked={a.isVisible ?? false} onChange={e=>change({isVisible:e.target.checked})}/> Visível aos jogadores</label>}
      {kind==="location" ? <>
        {choice("locationType","Tipo de local",LOCATION_TYPE_LABELS)}{field("district","Distrito")}
        {picker("parentLocationId","location","Local pai")}{picker("factionId","faction","Facção controladora")}{picker("controllerNpcId","npc","NPC responsável")}
        {refs("npc",world.npcs.filter(n=>n.details?.locationId===a.id || n.details?.frequentLocationIds?.includes(a.id)).map(n=>n.id),"Frequentadores")}
        {edit && <label>Planta interna<select value={a.linkedSubMapId ?? ""} onChange={e=>change({linkedSubMapId:e.target.value || null})}>
          <option value="">Sem vínculo</option>{Array.from(new Set([...world.pins.map(p=>p.subMapId), a.linkedSubMapId])).filter(Boolean).map(id=>
            <option key={id} value={id!}>{world.pins.find(p=>p.subMapId===id)?.label || id}</option>)}</select></label>}
      </> : <>
        {edit ? (
          <label>
            Relação com o grupo
            <select
              value={extractStandingFromTags(a.tags) ?? ""}
              onChange={(e) =>
                change({
                  tags: withFactionStandingTag(
                    a.tags,
                    (e.target.value as FactionStanding | "") ?? ""
                  ),
                })
              }
            >
              <option value="">Automática (pelos membros)</option>
              {(Object.entries(FACTION_STANDING_META) as Array<[FactionStanding, { label: string }]>).map(
                ([key, meta]) => (
                  <option key={key} value={key}>
                    {meta.label}
                  </option>
                )
              )}
            </select>
          </label>
        ) : (
          (() => {
            const standing = resolveFactionStanding(a, world.npcs);
            const meta = FACTION_STANDING_META[standing];
            return (
              <div>
                <small>Relação com o grupo</small>
                <p className="mt-1">
                  <span className={`wiki-pill ${meta.pillClass}`}>{meta.label}</span>
                </p>
              </div>
            );
          })()
        )}
        {nightRoster ? <FactionRoster article={a} world={world} base={base} gm={gm}/> : <>
        {picker("leaderNpcId","npc","Liderança")}{(edit || !world.npcs.some(n=>n.id===a.leaderNpcId)) && field("leaderName","Nome da liderança")}
        </>}
        {picker("headquartersLocationId","location","Sede principal")}{picker("territoryLocationIds","location","Territórios",true)}
        {field("territories","Domínios descritos",1000)}
        {refs("location",world.locations.filter(l=>l.factionId===a.id && !a.territoryLocationIds?.includes(l.id)).map(l=>l.id),"Locais controlados")}
        {!nightRoster && <>
        {picker("alliedFactionIds","faction","Aliados",true,"text-emerald-300")}{picker("rivalFactionIds","faction","Rivais",true,"text-red-300")}
        {refs("npc",world.npcs.filter(n=>n.details?.factionId===a.id || n.details?.secondaryFactionIds?.includes(a.id)).map(n=>n.id),"Membros conhecidos")}
        </>}
        {world.zones.some(z=>z.factionId===a.id) && <section><small>Zonas no mapa</small><div className="flex flex-wrap gap-1">{world.zones.filter(z=>z.factionId===a.id).map(z=><Link className="studio-ref" key={z.id} href={`${base}/map?map=${encodeURIComponent(z.mapId ?? "main")}&zone=${encodeURIComponent(z.id)}`}>{z.name}</Link>)}</div></section>}
      </>}
    </>}
    {(pins.length>0 || kind==="location" && (gm || subMap)) && <section><h3 className="studio-heading">No mapa</h3>
      {pins.map(p=><Link key={p.id} className="studio-ref" href={`${base}/map?map=${encodeURIComponent(p.mapId ?? "main")}&${kind==="location" ? "location="+encodeURIComponent(a.id) : "pin="+encodeURIComponent(p.id)}`}>{kind==="location" ? "Ver no mapa · " : ""}{p.label}</Link>)}
      {kind==="location" && pins.filter(p=>p.ambientAudioUrl && (gm||(!p.isSecret && p.isVisible && (!p.visibilityMode||p.visibilityMode==="always_visible")))).map(p=><button key={"ambient-"+p.id} type="button" className="world-shortcut" onClick={async()=>{
        const {ambientEngine}=await import("@/lib/audio/ambientEngine");
        await ambientEngine.playAmbient(p.ambientAudioUrl!,p.ambientAudioLabel||p.label);
      }}>Ouvir ambiente · {p.ambientAudioLabel||p.label}</button>)}
      {kind==="location" && !pins.length && gm && <Link className="studio-ref" href={`${base}/map?placeLocation=${encodeURIComponent(a.id)}`}>Marcar no mapa</Link>}
      {kind==="location" && subMap && <Link className="studio-ref border-[var(--accent)]/50 bg-[var(--accent)]/15 font-semibold text-[var(--accent)]" href={`${base}/map?map=${encodeURIComponent(subMap)}`}>Abrir planta interna</Link>}
    </section>}
  </aside>;
}
