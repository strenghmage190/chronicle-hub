"use client";

import { mentionDraft, publicLines } from "@/lib/wiki/mentions";
import dynamic from "next/dynamic";
import Link from "next/link";
import { getSystemMeta } from "@/lib/systems/catalog";
import { LoadingRows } from "@/components/layout/SectionLoading";
import { useContext, useCallback, useEffect, useMemo, useState } from "react";
import { Eye, EyeOff, Lock, Plus, ShieldAlert, Terminal } from "lucide-react";
import type { NpcEnemyStatblock } from "@/lib/v5/types";
import { getLatestPublishedSessionNumber } from "@/lib/wiki/wikiBlocks";
import { preserveInternalStandingTag, stripInternalWikiTags } from "@/lib/wiki/wikiLivingHelpers";
import { PublicDossiers } from "./NightDossiers";
import { WikiBentoHome } from "./WikiBentoHome";
import { FullscreenButton } from "@/components/shared/StudioFullscreen";
import { VvdStageFrame } from "@/components/shared/VvdStageFrame";
import { VvdTabBar } from "@/components/shared/VvdTabBar";

const WikiTerminalView = dynamic(
  () => import("./WikiTerminalView").then((m) => m.WikiTerminalView),
  { ssr: false }
);

import type { ForgeSeed } from "./EnemyForgeWizard";

const NpcEnemyStatblockPanel = dynamic(() =>
  import("./NpcEnemyStatblockPanel").then(m => m.NpcEnemyStatblockPanel));
const SecretNotesPanel = dynamic(() =>
  import("@/components/character/SecretNotesPanel").then(m => m.SecretNotesPanel));
const NpcDraftDialog = dynamic(() => import("./NpcDraftDialog"), {ssr:false});
const EnemyForgeWizard = dynamic(
  () => import("./EnemyForgeWizard").then((m) => m.EnemyForgeWizard),
  { ssr: false }
);
const WorldCreateModal = dynamic(
  () => import("./WorldCreateModal").then((m) => m.WorldCreateModal),
  { ssr: false }
);
import { categories, templatesFor, type WorldTemplate } from "./worldTemplates";
import { useRouter, useSearchParams } from "next/navigation";

import { useAuth } from "@/components/providers/AuthProvider";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { FogSeal } from "@/components/rpg";
import { useToast } from "@/components/ui/ToastProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { publishSpotlight } from "@/lib/firebase/live";
import { deleteNpc, deleteFaction, deleteLocation, updateNpc, updateFaction, updateLocation } from "@/lib/firebase/wiki";
import { Mycelium } from "../../character/AssimFieldTheme";
import { getSystemWikiLabels } from "@/lib/systems/catalog";
import { getLocationAncestors, wouldCreateLocationCycle } from "@/lib/wiki/locationHierarchy";
import { EntityCoverHeader } from "./EntityCoverHeader";
import { WorldSplitWorkspace } from "./WorldSplitWorkspace";
import { BacklinksPanel } from "./BacklinksPanel";
import { WorldIndex, relations } from "./WorldIndex";
import { WikiArticleLayout } from "./WikiArticleLayout";
import { EntityGallery } from "./EntityGallery";
import { WorldNarrative } from "./WorldNarrative";
import { WorldInfobox } from "./WorldInfobox";
import { backlinks, createArticle, routes, WorldContext, type Article, type Kind } from "./worldData";
import "./worldStudio.css";

export function WorldStudio({ kind }: {kind: Kind}) {
  const world = useContext(WorldContext);
  const { campaign, member, isStoryteller } = useCampaign();
  if (!world) throw new Error("WorldStudio requer o layout da Wiki");
  return <Studio key={JSON.stringify([campaign.id, member.uid, isStoryteller, kind])} kind={kind} world={world}/>;
}

function Studio({kind, world}: {kind:Kind; world: NonNullable<React.ContextType<typeof WorldContext>>}) {
  const { campaign, member, isStoryteller:gm }=useCampaign();
  const { user }=useAuth();
  const { pushToast }=useToast();
  const error=useCallback((err:unknown)=>pushToast({title:"Estúdio de mundo",description:formatFirebaseError(err),variant:"error"}),[pushToast]);
  const status = world.status[kind];
  const params=useSearchParams();
  const router=useRouter();
  const selected=params?.get("selected") ?? null;
  const [editor,setEditor]=useState<{id:string; patch:Partial<Article>}|null>(()=>gm && selected && params?.get("edit")==="1" ? {id:selected,patch:{}} : null);
  const [busy,setBusy]=useState(false);
  const [generating,setGenerating]=useState(false);
  const [forge,setForge]=useState<ForgeSeed | true | null>(null);
  const [creation,setCreation]=useState<{parent?:string; template?:WorldTemplate}|null>(null);
  const [screenShareMode, setScreenShareMode] = useState(false);
  const [shareReady, setShareReady] = useState(false);
  const [wikiSkin, setWikiSkin] = useState<"studio" | "terminal">("studio");
  const latestPublishedSession = useMemo(
    () => getLatestPublishedSessionNumber(world.sessions),
    [world.sessions]
  );

  useEffect(() => {
    if (!gm) {
      setScreenShareMode(false);
      return;
    }
    try {
      const saved = window.sessionStorage.getItem(`chronicle:gm-screen-share:${campaign.id}`);
      setScreenShareMode(saved === "1");
    } catch {
      // ignore storage errors
    } finally {
      setShareReady(true);
    }
  }, [campaign.id, gm]);

  const toggleScreenShare = useCallback(() => {
    setScreenShareMode((prev) => {
      const next = !prev;
      try {
        window.sessionStorage.setItem(`chronicle:gm-screen-share:${campaign.id}`, next ? "1" : "0");
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, [campaign.id]);
  const source:Article|undefined=world.articles[kind].find(x=>x.id===selected);
  const edit=gm && !!editor && editor.id===selected;
  const dirty=edit && Object.keys(editor.patch).length>0;
  const a=source && edit ? {...source,...editor.patch} : source;
  const system=campaign.system ?? "vtm_v5";
  const statusLabels={alive:"Vivo",dead:"Morto",missing:"Desaparecido",torpor:getSystemWikiLabels(system).incapacitatedLabel};
  const sealed=kind==="npc" && !gm && a?.visibilityState==="partial";
  const needsReferences = Boolean(source && !sealed);
  const { setReferencesActive } = world;
  useEffect(() => {
    if (!needsReferences) return;
    setReferencesActive(true);
    return () => setReferencesActive(false);
  }, [needsReferences, setReferencesActive]);
  const base=`/c/${campaign.id}`;
  const mentions=useMemo(()=>selected && !sealed && !screenShareMode ? backlinks(world,campaign.id,kind,selected) : [],[world,campaign.id,kind,selected,sealed,screenShareMode]);
  const discard=()=>!busy && (!dirty || window.confirm("Descartar as alterações não salvas?"));
  useEffect(()=>{
    if (!dirty) return;
    const unload=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue="";};
    const anchor=(e:MouseEvent)=>{
      const link=e.target instanceof Element && e.target.closest("a[href]");
      if (!link || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (busy || !window.confirm("Descartar as alterações não salvas?")) {e.preventDefault();e.stopPropagation();}
      else setEditor(null);
    };
    window.addEventListener("beforeunload",unload);
    document.addEventListener("click",anchor,true);
    return ()=>{window.removeEventListener("beforeunload",unload);document.removeEventListener("click",anchor,true);};
  },[dirty,busy]);
  function navigate(id:string|null) {
    const url=new URL(window.location.href);
    if(id) url.searchParams.set("selected",id); else url.searchParams.delete("selected");
    url.searchParams.delete("edit");
    window.history.replaceState(null,"",url);
    setCreation(null);setEditor(null);
  }
  function select(id:string|null) { if (id!==selected && discard()) navigate(id); }
  function change(patch:Partial<Article>) {
    setEditor(prev=>prev && prev.id===selected ? {...prev,patch:{...prev.patch,...patch}} : prev);
  }
  async function quickCreate(target:Kind,value:string) {
    if (!gm || !value.trim()) return null;
    try { return await createArticle(campaign.id,target,value.trim()); } catch(err) {error(err);return null;}
  }
  function start(parent?: string, template?: WorldTemplate) {
    if (discard()) setCreation({ parent, template });
  }
  async function create(target: Kind, name: string, fields: Partial<Article>, enemy?: NpcEnemyStatblock) {
    if (!gm) return;
    const id = await createArticle(campaign.id, target, name, fields, enemy);
    if (target === kind) {
      navigate(id);
      setEditor({ id, patch: {} });
    } else {
      setEditor(null);
      setCreation(null);
      router.push(`${base}/${routes[target]}?selected=${encodeURIComponent(id)}&edit=1`);
    }
  }
  async function save() {
    if (!a || !edit || busy || !a.name.trim()) return;
    setBusy(true);
    try {
      const p=editor.patch;
      if (kind==="npc") await updateNpc(campaign.id,a.id,p,p);
      else if (kind==="faction") await updateFaction(campaign.id,a.id,p);
      else {
        if (p.parentLocationId && wouldCreateLocationCycle(world.locations,a.id,p.parentLocationId)) throw new Error("Este vínculo criaria um ciclo entre locais.");
        await updateLocation(campaign.id,a.id,p);
      }
      setEditor(null);pushToast({title:"Alterações salvas",variant:"success"});
    } catch(err) {error(err);} finally {setBusy(false);}
  }
  async function remove() {
    if (!gm || !a || busy || !window.confirm(`Excluir “${a.name}” e descartar as edições abertas?`)) return;
    setBusy(true);
    try {await ({npc:deleteNpc,location:deleteLocation,faction:deleteFaction}[kind])(campaign.id,a.id);navigate(null);}
    catch(err){error(err);} finally {setBusy(false);}
  }
  const avatarKey=kind==="npc" ? "avatarUrl" : kind==="faction" ? "crestUrl" : "imageUrl";
  const subtitleKey=kind==="npc" ? "quote" : "motto";
  const spotlight=gm && user && a ? async (url:string|null, caption:string,body="")=>{
    try {
      await publishSpotlight(campaign.id,{kind,title:a.name,subtitle:caption,imageUrl:url,body:mentionDraft(publicLines(body),world.targets.filter(t=>t.published)).text,triggeredBy:user.uid});
      pushToast({title:"Projetado para a mesa",variant:"success"});
    } catch(err) {error(err);}
  } : undefined;
  const list = status === "loading" ? <LoadingRows label="Carregando registros…"/> :
    status === "error" ? <p role="alert">Não foi possível carregar os registros.</p> :
    <WorldIndex uid={member.uid} kind={kind} world={world} gm={gm} campaignId={campaign.id} screenShareMode={screenShareMode} selected={selected} select={select} create={start} statusLabels={statusLabels}/>;
  const gallerySpotlight=spotlight && ((url:string,caption:string)=>void spotlight(url,caption));
  const fog=a?.visibilityState ?? (a?.isVisible ? "revealed" : "hidden");
  const records: Article[] = world.articles[kind];
  const revealed = records.filter(r => kind === "npc" ? r.visibilityState === "revealed" : r.isVisible).length;
  const { icon: Icon, action } = categories[kind];
  const shortcuts = templatesFor(system, kind).filter(t => t.tags.length);
  const title = {npc:"Dossiês de NPCs", location:"Atlas de Locais", faction:"Facções & Seitas"}[kind];
  const subtitle = {npc:"Personagens, vínculos e segredos da campanha.", location:"Territórios, refúgios e lugares da campanha.", faction:"Grupos, alianças e disputas da campanha."}[kind];
  if (gm && !shareReady) return <LoadingRows label="Abrindo acervo…"/>;
  if (system === "vtm_v5" && gm) {
    if (screenShareMode) return <PublicDossiers world={world} campaignId={campaign.id} title={title} kind={kind} close={toggleScreenShare}/>;
  }
  const detail = status !== "ready" ?
    <div className="grid min-h-56 place-items-center text-[var(--text-muted)]">
      <Icon aria-hidden size={32}/>
      {selected && <p role="status">{status === "loading" ? "Abrindo registro…" : "Registro indisponível."}</p>}
    </div> : !a ? <div className="flex h-full min-h-56 flex-col items-center justify-center gap-3 px-3 py-10 text-center">
    <Icon size={32} strokeWidth={1.25} className="text-[var(--text-secondary)]"/>
    <h2 className="font-display text-2xl">Aguardando registro disponível</h2>
    <p className="text-sm text-[var(--text-secondary)]">{revealed} revelados · {records.length - revealed} na névoa</p>
  </div> :
    sealed ? <article className="mx-auto max-w-lg space-y-4 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-raised)]/60 px-6 py-10 text-center">
      {a.avatarUrl ? (
        <img className={`rpg-portrait mx-auto size-28 rounded-full object-cover ${a.status==="dead" ? "grayscale" : ""}`} alt="" src={a.avatarUrl}/>
      ) : (
        <div className="mx-auto grid size-28 place-items-center rounded-full border border-[var(--border)] bg-[var(--bg-surface)] text-2xl font-bold text-[var(--text-primary)]">
          {a.name.slice(0, 2).toUpperCase()}
        </div>
      )}
      <div className="flex justify-center"><FogSeal state="partial"/></div>
      <h2 className="font-display text-3xl text-[var(--text-primary)]">{a.name}</h2>
      <p className="text-sm text-[var(--text-secondary)]">{statusLabels[a.status!]} · {relations[a.relationship!]}</p>
      <p className="text-xs font-medium tracking-wide text-[var(--text-muted)] uppercase">Informação restrita · Em investigação</p>
    </article> :
    <fieldset disabled={busy} key={a.id} className="min-w-0 space-y-5">
      {kind==="location" && <nav aria-label="Caminho do local" className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-muted)]">
        {getLocationAncestors(world.locations,a.id).map(l=><button type="button" className="hover:text-[var(--accent)]" key={l.id} onClick={()=>select(l.id)}>{l.name} ›</button>)}<span className="font-medium text-[var(--text-primary)]">{a.name}</span></nav>}
      <EntityCoverHeader coverSeed={campaign.system === "beyonders" ? a.id : undefined} title={a.name} avatarUrl={a[avatarKey]} coverUrl={a.coverUrl} avatarFallback={a.name}
        subtitle={a[subtitleKey] ?? a.district} tags={stripInternalWikiTags(a.tags)} badges={<FogSeal state={fog}/>} dead={a.status==="dead"}
        canEdit={gm} editMode={edit} onToggleEditMode={next=>{
          if(next && !edit) setEditor({id:a.id,patch:{}}); else if(!next && discard()) setEditor(null);
        }} onTitle={name=>change({name})} onAvatar={v=>change({[avatarKey]:v})} onCover={coverUrl=>change({coverUrl})}
        subtitleLabel={kind==="npc" ? "Frase marcante" : "Lema"} onSubtitle={kind==="location" ? undefined : v=>change({[subtitleKey]:v})}
        onTags={tags=>change({tags:preserveInternalStandingTag(a.tags, tags)})} onDelete={remove}
        onSpotlight={spotlight && (()=>void spotlight(a[avatarKey] ?? a.coverUrl ?? null,a[subtitleKey] ?? "",a.publicBio || a.philosophy || a.description))}
        extraActions={edit && <button type="button" className="btn-accent" disabled={!dirty || !a.name.trim()} onClick={save}>{busy ? "Salvando…" : "Salvar"}</button>}/>
      {gm ? (
        <div className="wiki-public-banner">
          <span>{system === "vtm_v5" ? fog === "hidden" ? "Oculto da mesa" : fog === "partial" ? "Revelação parcial" : "Revelado à mesa" : "Conteúdo Público"}</span>
          {screenShareMode ? (
            <span className="inline-flex items-center gap-1 text-[11px] text-amber-300">
              <ShieldAlert className="h-3.5 w-3.5" />
              Tela compartilhada ativa
            </span>
          ) : null}
        </div>
      ) : null}
      <WikiArticleLayout campaignId={campaign.id} uid={member.uid} gm={gm} target={{type:kind,id:a.id}}
        base={base} edit={edit} shared={screenShareMode} archived={campaign.archived} revealed={fog === "revealed"}
        key={JSON.stringify([a.id,screenShareMode,edit])}
        sections={{
          story: <>
            <WorldNarrative createNpc={gm && !screenShareMode ? name=>quickCreate("npc",name) : undefined} key={`${a.id}-${edit}`} kind={kind} article={a} system={system} targets={screenShareMode ? world.targets.filter(t=>t.published) : world.targets} gm={gm} edit={edit} change={change} spotlight={gallerySpotlight} latestPublishedSession={latestPublishedSession} screenShareMode={screenShareMode}/>
            {kind==="location" && world.locations.some(l=>l.parentLocationId===a.id) && <section><h3 className="studio-heading">Dentro deste local</h3>
              {world.locations.filter(l=>l.parentLocationId===a.id).map(l=><button type="button" className="studio-ref" key={l.id} onClick={()=>select(l.id)}>{l.name}</button>)}</section>}
          </>,
          gallery: <EntityGallery images={a.gallery ?? []} editMode={edit} onChange={gallery=>change({gallery})} onSpotlightImage={gallerySpotlight}/>,
          info: <WorldInfobox a={a} kind={kind} world={world} edit={edit} gm={gm} base={base} system={system} statusLabels={statusLabels} change={change} create={quickCreate}/>,
          links: <>
            <BacklinksPanel campaignId={campaign.id} mentions={mentions} trees={world.trees.flatMap(t=>t.members.filter(m=>m.linkedType===kind && m.linkedId===a.id).map(m=>({treeId:t.id,treeName:t.name,memberId:m.id})))}/>
            {world.moreEvents && <button type="button" className="btn-ghost-glass" onClick={world.loadMoreEvents}>Buscar referências em eventos anteriores</button>}
          </>,
        }}>
          {gm && (
            screenShareMode ? (
              <section className="wiki-secrets-redacted flex flex-wrap items-center justify-between gap-3" aria-label="Segredos ocultos">
                <div className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)]">
                  <Lock className="h-4 w-4 shrink-0 text-amber-300" />
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      Segredos do Mestre ocultos (Modo Tela Compartilhada)
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Notas privadas e ficha de ameaça protegidas contra spoilers.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={toggleScreenShare}
                  className="btn-ghost-glass inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Mostrar Segredos
                </button>
              </section>
            ) : (
              <section className="wiki-secrets-vault space-y-4" aria-label="Segredos do Mestre">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/25 pb-2.5">
                  <span className="font-mono-num inline-flex items-center gap-1.5 rounded bg-amber-950/70 px-2 py-0.5 text-[11px] font-bold tracking-wider text-amber-200 uppercase">
                    <Lock className="h-3 w-3" />
                    Apenas Mestre
                  </span>
                  <button
                    type="button"
                    onClick={toggleScreenShare}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <EyeOff className="h-3.5 w-3.5" />
                    Ocultar Segredos
                  </button>
                </div>
                {kind==="npc" && <NpcEnemyStatblockPanel key={a.id} campaign={campaign.id} npc={a.id} name={a.name} system={system} legacy={!!(a.quickStats || a.systemProfile?.["VD ou NEX"])}/>}
                <SecretNotesPanel campaignId={campaign.id} entityType={kind} entityId={a.id} entityTitle={a.name}/>
              </section>
            )
          )}
      </WikiArticleLayout>
    </fieldset>;
  const home = !selected && wikiSkin === "studio";
  const category = kind === "npc" && params?.get("index") !== "1" ? null : kind;
  const controls = (
    <div className="flex flex-wrap items-center gap-2">
      {!home && <FullscreenButton className="world-shortcut" />}
      {home && !screenShareMode ? (
        <button type="button" className="world-shortcut" onClick={() => setWikiSkin("terminal")}>
          <Terminal size={16}/> Terminal
        </button>
      ) : !home ? (
        <VvdTabBar
          ariaLabel="Modo da Wiki"
          activeId={wikiSkin}
          onChange={setWikiSkin}
          tabs={[
            { id: "studio", label: "Estúdio" },
            { id: "terminal", label: "Terminal", icon: <Terminal className="h-3.5 w-3.5" /> },
          ]}
        />
      ) : null}
      {gm && (
        <button
          type="button"
          aria-pressed={screenShareMode}
          onClick={toggleScreenShare}
          className={`btn-ghost-glass inline-flex min-h-[42px] items-center gap-2 rounded-xl px-3.5 text-xs font-semibold ${
            screenShareMode ? "border-amber-400/60 bg-amber-950/35 text-amber-200" : ""
          }`}
        >
          {screenShareMode ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
          {system === "vtm_v5" ? "Visão da mesa" : screenShareMode ? "Modo Tela Compartilhada: ON" : "Ocultar Segredos"}
        </button>
      )}
      {gm && !screenShareMode && kind === "npc" && (
        <details>
          <summary className="world-shortcut cursor-pointer">Ferramentas de NPC</summary>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className="world-shortcut" onClick={()=>{if(discard())setGenerating(true);}}>Gerar NPC</button>
            <button type="button" className="world-shortcut" onClick={()=>{if(discard())setForge(true);}}>Nova ameaça / Inimigo</button>
          </div>
        </details>
      )}
      {gm && !screenShareMode && <button type="button" disabled={busy} className="btn-accent inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-sm font-semibold" onClick={()=>start()}><Plus size={16}/>{home && !category ? "Novo verbete" : action}</button>}
    </div>
  );
  return <div data-night-wiki={system === "vtm_v5" ? kind : undefined} className="world-studio mx-auto max-w-[1600px] space-y-4 px-3 pt-5 pb-24 sm:px-6">
    {!home && <header className="flex flex-wrap items-center justify-between gap-4">
      {system === "assimilacao" && <Mycelium />}
      <div><Link className="world-shortcut" href={base + "/npcs"}>← Wiki</Link><h1 className="font-display text-3xl">{title}</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">{subtitle}{status === "ready" && <> · {records.length} {records.length === 1 ? "registro" : "registros"}</>}</p>
      </div>
      {controls}
    </header>}
    {gm && generating && <NpcDraftDialog close={()=>setGenerating(false)} saved={id=>{setGenerating(false);navigate(id)}}/>}
    {gm && forge && <EnemyForgeWizard seed={forge===true?undefined:forge} campaign={campaign.id} system={system} onClose={()=>setForge(null)} onSaved={id=>{setForge(null);if(kind==="npc"){navigate(id);}else router.push(base+"/npcs?selected="+id);}}/>}
    {gm && creation && <WorldCreateModal initialKind={kind} initialTemplate={creation.template} parent={creation.parent} system={system}
      world={world} onForge={seed=>{setCreation(null);setForge(seed);}} onClose={()=>setCreation(null)} onCreate={create}/>}
    {wikiSkin === "terminal" ? (
      <VvdStageFrame
        title="Terminal da Crônica"
        subtitle="Consulte verbetes por comandos (/search, /open, /stats)."
        icon={<Terminal className="h-4 w-4" />}
      >
        <WikiTerminalView
          system={system}
          world={world}
          gm={gm}
          onOpenEntry={(targetKind, id) => {
            setWikiSkin("studio");
            if (targetKind === kind) {
              navigate(id);
            } else {
              router.push(`${base}/${routes[targetKind]}?selected=${encodeURIComponent(id)}`);
            }
          }}
          onExitTerminal={() => setWikiSkin("studio")}
        />
      </VvdStageFrame>
    ) : home ? (
      <WikiBentoHome
        key={category ?? "all"}
        base={base}
        title={campaign.name}
        banner={campaign.wikiBannerUrl || campaign.wallpaperUrl}
        canCustomize={gm && !screenShareMode && !campaign.archived}
        factionLabel={getSystemMeta(system).factionLabel}
        world={world}
        shared={screenShareMode}
        category={category}
        index={list}
        actions={controls}
        shortcuts={gm && !screenShareMode ? shortcuts : []}
        onCreateFromTemplate={t => start(undefined, t)}
      />
    ) : (
      <WorldSplitWorkspace hasSelection={!!selected} onClearSelection={()=>select(null)} sidebar={list} detail={detail}/>
    )}
  </div>;
}
