"use client";
import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { BookOpen, ChevronDown, Dices, Droplet, Pencil } from "lucide-react";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import { WodSymbol } from "@/components/rpg/WodSymbol";
import { vampireSheetCatalog } from "@/lib/compendium/vampireSheetCatalog";
import { normalizeV5Terminology } from "@/lib/compendium/vtm-v5";
import { purchaseBloodNode } from "@/lib/firebase/characters";
import { bloodPurchase } from "@/lib/v5/bloodTree";
import { getDisciplineSymbolSrc } from "@/lib/v5/wodAssets";
import { V5_DISCIPLINES } from "@/lib/v5/constants";
import type { CharacterData, Discipline } from "@/lib/v5/types";
import { useSheetCompendium } from "./useSheetCompendium";
import { BloodHeart } from "./BloodHeart";
import styles from "./BloodTree.module.css";

function Vessels({ name }: {name: string}) {
  const thick = name === "Fortitude" || name === "Potência";
  return <svg viewBox="0 0 68 42" preserveAspectRatio="none" aria-hidden="true" className={styles.vessels}>
    <path d="M0 0C2 24 13 30 32 25S51 16 68 21" strokeWidth={thick ? 5 : 2.5} strokeDasharray={name==="Ofuscação" ? "9 3 2 4" : undefined}/>
    <path strokeWidth=".9" d="M4 14Q12 19 15 14T28 6M16 15L19 4M38 23Q45 17 46 12T58 3M47 10L57 8M48 20Q55 26 57 33L67 38M57 32L64 29M24 26Q31 38 44 37"/>
    {name==="Auspícios" ? <path d="M20 26Q35 7 53 21Q36 38 20 26Zm14-4a3 3 0 1 0 6-1a3 3 0 1 0-6 1"/> :
      <path d={thick ? "M10 20q5 15 25 12m-6-9 4 6m2-8 4 6m2-9 4 6" : "M12 22q8-2 14-12m-7 11 10-3m11 6q10 1 15 10"}/>}
  </svg>;
}

interface Props {
  character: CharacterData;
  canEdit: boolean;
  onRoll: (disc: Discipline, name: string, pool: string) => void;
  onRouse?: (label: string) => void;
  onCompendium: () => void;
  onEdit?: () => void;
}

export function BloodTree({character, canEdit, onRoll, onRouse, onCompendium, onEdit}: Props) {
  const items = useSheetCompendium("vtm_v5", true);
  const catalog = useMemo(()=>vampireSheetCatalog("vtm_v5",items).powers.flatMap(p=>{
    if (p.private || p.level===null) return [];
    const family = p.family;
    const ritual = family==="Rituais" || family==="Cerimônias" || family==="Alquimia";
    const discipline = family==="Rituais" ? "Feitiçaria de Sangue" : family==="Cerimônias" ? "Oblívio" :
      family==="Alquimia" ? "Alquimia Sangue-Ralo" : p.discipline;
    return [{...p, discipline, ritual, level:p.level, description:p.summary}];
  }),[items]);
  const [evolving,setEvolving] = useState(false);
  const [branch,setBranch] = useState(character.disciplines[0]?.name ?? "Animalismo");
  const [expanded,setExpanded] = useState<string | null>(null);
  const [branchFilter, setBranchFilter] = useState<string>("all");
  const [selected,select] = useState<{branch:string; id:string; candidate:boolean}>();
  const [hoveredBranch, setHoveredBranch] = useState<string | null>(null);
  const [learned,setLearned] = useState("");
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  const root = useRef<HTMLElement>(null);
  const [wide,setWide] = useState(false);
  useEffect(()=>{
    if (!root.current) return;
    const observer = new ResizeObserver(([entry])=>setWide(entry.contentRect.width>=500));
    observer.observe(root.current);
    return ()=>observer.disconnect();
  },[]);
  const growth = evolving && canEdit;
  const firstDiscWithPower = character.disciplines.find(d => d.powers.length > 0);
  const activeSelection = selected ?? (wide && !growth && firstDiscWithPower
    ? { branch: firstDiscWithPower.name, id: firstDiscWithPower.powers[0].id, candidate: false }
    : undefined);
  const disc = character.disciplines.find(d=>d.name===activeSelection?.branch);
  const owned = activeSelection?.candidate ? undefined : disc?.powers.find(p=>p.id===activeSelection?.id);
  const match = catalog.find(p=>p.discipline===activeSelection?.branch && (activeSelection?.candidate ? p.id===activeSelection.id :
    owned && ([p.id,"power:"+p.id,"ritual:"+p.id].includes(owned.id) || p.name===owned.name || p.aliases?.includes(owned.name))));
  const choice = owned || (growth && match);
  const terms = match && bloodPurchase(character,match);
  const formula = (owned?.dicePool || match?.dicePool || "").trim();
  const costText = normalizeV5Terminology((choice && (choice.cost || match?.cost)) || "");
  const needsRouse = /checagem|sangue|rouse/i.test(costText) && !/^gr[aá]tis|^gratuito/i.test(costText);
  const rollable = formula && !/^(?:nenhum[a]?|não se aplica|n\/a|[-—–])\.?$/i.test(formula);
  function selectPower(name:string,id:string,candidate=false) {
    select({branch:name,id,candidate});
    setMessage("");
  }
  const pulseDuration = character.hunger === 5 ? "1.65s" : "2.2s";
  const inspector = choice && <aside className={`${styles.inspector} chronicle-scroll`} aria-label={"Detalhes de "+choice.name}>
    <small className="font-mono-num">{activeSelection?.branch} · Nível {choice.level}</small>
    <h4>{choice.name}</h4>
    {costText && <p>Custo de uso · {costText}</p>}
    {match?.duration && <p>Duração · {normalizeV5Terminology(match.duration)}</p>}
    {(owned?.amalgam || match?.amalgam) && <p>Amálgama · {owned?.amalgam || match?.amalgam}</p>}
    {match?.prerequisite && <p>Requer {normalizeV5Terminology(match.prerequisite)}</p>}
    {owned && disc?.name === "Fortitude" && match?.name === "Resiliência" && <p>Vitalidade · +{disc.level} pela Fortitude</p>}
    <MarkdownContent content={normalizeV5Terminology(choice.description || match?.summary || "Descrição pendente na ficha.")}/>
    {rollable && <p className="font-mono-num">Parada · {normalizeV5Terminology(formula)}</p>}
    {(owned && disc && (rollable || needsRouse)) && (
      <div className="flex flex-wrap gap-2">
        {canEdit && rollable && <button type="button" className="btn-accent" onClick={()=>onRoll(disc,owned.name,formula)}><Dices size={16}/> Rolar</button>}
        {needsRouse && onRouse && canEdit && <button type="button" className="btn-ghost-glass" onClick={()=>onRouse(`${disc.name}: ${owned.name}`)}><Droplet size={15}/> Checagem de Sangue</button>}
      </div>
    )}
    {activeSelection?.candidate && growth && match && terms && <>
      <p className="font-mono-num">Aprendizado · {terms.xp} XP</p>
      <button className="btn-accent" type="button" disabled={busy || !!terms.reason} onClick={async()=>{
        setBusy(true);
        try {
          await purchaseBloodNode(character.campaignId,character.id,match);
          setLearned(match.discipline);
          setExpanded(match.discipline);
          selectPower(match.discipline,(match.ritual?"ritual:":"power:")+match.id);
          setEvolving(false);
          setMessage(match.name+" aprendido.");
        } catch(error) {setMessage(error instanceof Error ? error.message : "Falha ao registrar aprendizado.");}
        finally {setBusy(false);}
      }}>{terms.reason || (busy ? "Registrando…" : "Confirmar aprendizado")}</button>
    </>}
  </aside>;
  const branches = growth
    ? [branch]
    : character.disciplines
        .map((d) => d.name)
        .filter((name) => branchFilter === "all" || name === branchFilter);
  const disciplineChoices = Array.from(new Set([...V5_DISCIPLINES, ...character.disciplines.map(d=>d.name)]));
  return <section className={styles.tree} ref={root} data-hunger={character.hunger} style={{ "--pulse-duration": pulseDuration } as CSSProperties} aria-label="Árvore de Sangue">
    <header className={styles.heading}>
      <h3>Árvore de Sangue</h3>
      {canEdit && onEdit && <button type="button" disabled={busy} onClick={onEdit}
        aria-label="Editar disciplinas e poderes" className={`btn-ghost-glass ${styles.edit}`}>
        <Pencil size={14} aria-hidden="true" /> Editar
      </button>}
      <div>
      <button type="button" className="btn-ghost-glass" onClick={onCompendium}><BookOpen size={15}/> Compêndio</button>
      {canEdit && <button type="button" className={growth ? "btn-ghost-glass" : "btn-accent"} disabled={busy} aria-pressed={growth} onClick={()=>{
        if (!growth) setExpanded(branch);
        setEvolving(!growth);select(undefined);setLearned("");setMessage("");
      }}>{growth ? "Voltar à ficha" : "Evoluir com XP"}</button>}
    </div></header>
    {!growth && character.disciplines.length > 1 && (
      <div className={styles.studyChips} style={{ paddingTop: ".55rem" }} role="group" aria-label="Filtrar disciplinas aprendidas">
        <button
          type="button"
          aria-pressed={branchFilter === "all"}
          onClick={() => setBranchFilter("all")}
        >
          Todas
        </button>
        {character.disciplines.map((d) => (
          <button
            key={d.name}
            type="button"
            aria-pressed={branchFilter === d.name}
            onClick={() => {
              setBranchFilter(d.name);
              setExpanded(d.name);
              if (d.powers[0]) selectPower(d.name, d.powers[0].id, false);
            }}
          >
            {d.name} {"•".repeat(Math.max(1, Math.min(5, d.level)))}
          </button>
        ))}
      </div>
    )}
    {growth && <div className={styles.study}><strong className="font-mono-num">{character.xpCurrent} XP disponíveis</strong>
      <div className={styles.studyChips} role="group" aria-label="Escolher disciplina para evoluir">
        {disciplineChoices.map(name=>
          <button type="button" key={name} disabled={busy} aria-pressed={branch===name} onClick={()=>{
            setExpanded(name);setBranch(name);select(undefined);setMessage("");
          }}>{name}</button>)}
      </div></div>}
    <div className={styles.layout} data-wide={wide && !!choice}>
      {branches.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={`${styles.heart} ${styles.heartCentered}`}><BloodHeart/></div>
          <p>Nenhuma disciplina despertada ainda. Explore o Compêndio ou evolua com XP para despertar o sangue.</p>
          <div className={styles.emptyActions}>
            <button type="button" className="btn-ghost-glass" onClick={onCompendium}><BookOpen size={14}/> Abrir Compêndio</button>
            {canEdit && (
              <button type="button" className="btn-accent" onClick={() => { setExpanded(branch); setEvolving(true); select(undefined); }}>
                Evoluir com XP
              </button>
            )}
          </div>
        </div>
      ) : (
      <div className={`${styles.anatomy} chronicle-scroll`}><div className={styles.heart}><BloodHeart/></div>
        {branches.map(name=>{
          const discipline = character.disciplines.find(d=>d.name===name);
          const rating = Math.max(0,Math.min(5,discipline?.level ?? 0));
          const candidates = growth ? catalog.filter(p=>p.discipline===name && bloodPurchase(character,p).reason!=="Já aprendido").sort((a,b)=>a.level-b.level) : [];
          const nodes = [...(discipline?.powers ?? []).map(p=>({power:p,candidate:false})),...candidates.map(p=>({power:p,candidate:true}))];
          const isLit = hoveredBranch === name || activeSelection?.branch === name;
          return <section key={name} className={styles.branch} data-learned={learned===name} data-lit={isLit || undefined} data-expanded={expanded===name}>
            <Vessels name={name}/><h4><button className={styles.branchToggle} type="button" disabled={busy}
              aria-expanded={expanded===name} onClick={()=>{
                setExpanded(expanded===name ? null : name);
                select(undefined);setMessage("");
              }}><WodSymbol src={getDisciplineSymbolSrc(name)}/>{name}
              <small aria-label={rating+" de 5 pontos"}>{"●".repeat(rating)}{"○".repeat(5-rating)}</small><ChevronDown size={16} aria-hidden="true"/></button></h4>
            {expanded===name && <div className={styles.nodes}>{nodes.map(({power,candidate})=>{
              const active = activeSelection?.branch===name && activeSelection?.id===power.id && activeSelection?.candidate===candidate;
              return <Fragment key={String(candidate)+power.id}><button type="button" disabled={busy} data-candidate={candidate} aria-expanded={active}
                onMouseEnter={()=>setHoveredBranch(name)} onMouseLeave={()=>setHoveredBranch(null)}
                onClick={()=>active ? select(undefined) : selectPower(name,power.id,candidate)}><i/><span>{power.name}</span><small>Nv. {power.level}</small><ChevronDown size={14} aria-hidden="true"/></button>
                {!wide && active && inspector}</Fragment>;
            })}{!nodes.length && <p>Nenhum poder registrado.</p>}</div>}
          </section>;
        })}
      </div>
      )}{wide && inspector}
    </div><p role="status">{message}</p>
  </section>;
}
