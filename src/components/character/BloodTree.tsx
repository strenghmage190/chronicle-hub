"use client";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, ChevronDown, Dices } from "lucide-react";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import { WodSymbol } from "@/components/rpg/WodSymbol";
import { vampireSheetCatalog } from "@/lib/compendium/vampireSheetCatalog";
import { purchaseBloodNode } from "@/lib/firebase/characters";
import { bloodPurchase } from "@/lib/v5/bloodTree";
import { getDisciplineSymbolSrc } from "@/lib/v5/wodAssets";
import type { CharacterData, Discipline } from "@/lib/v5/types";
import { useSheetCompendium } from "./useSheetCompendium";
import { BloodHeart } from "./BloodHeart";
import styles from "./BloodTree.module.css";

function Vessels({ name }: {name: string}) {
  const thick = name === "Fortitude" || name === "Potência";
  return <svg viewBox="0 0 68 42" preserveAspectRatio="none" aria-hidden="true" className={styles.vessels}>
    <path d="M0 0C2 24 13 30 32 25S51 16 68 21" strokeWidth={thick ? 5 : 2.5} strokeDasharray={name==="Ofuscação" ? "9 3 2 4" : undefined}/>
    {name==="Auspícios" ? <path d="M20 26Q35 7 53 21Q36 38 20 26Zm14-4a3 3 0 1 0 6-1a3 3 0 1 0-6 1"/> :
      <path d={thick ? "M10 20q5 15 25 12m-6-9 4 6m2-8 4 6m2-9 4 6" : "M12 22q8-2 14-12m-7 11 10-3m11 6q10 1 15 10"}/>}
  </svg>;
}

interface Props {
  character: CharacterData;
  canEdit: boolean;
  onRoll: (disc: Discipline, name: string, pool: string) => void;
  onCompendium: () => void;
}

export function BloodTree({character, canEdit, onRoll, onCompendium}: Props) {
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
  const [expanded,setExpanded] = useState<string | null>(character.disciplines[0]?.name ?? null);
  const [selected,select] = useState<{branch:string; id:string; candidate:boolean}>();
  const [learned,setLearned] = useState("");
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  const root = useRef<HTMLElement>(null);
  const [wide,setWide] = useState(false);
  useEffect(()=>{
    if (!root.current) return;
    const observer = new ResizeObserver(([entry])=>setWide(entry.contentRect.width>=680));
    observer.observe(root.current);
    return ()=>observer.disconnect();
  },[]);
  const growth = evolving && canEdit;
  const disc = character.disciplines.find(d=>d.name===selected?.branch);
  const owned = selected?.candidate ? undefined : disc?.powers.find(p=>p.id===selected?.id);
  const match = catalog.find(p=>p.discipline===selected?.branch && (selected?.candidate ? p.id===selected.id :
    owned && ([p.id,"power:"+p.id,"ritual:"+p.id].includes(owned.id) || p.name===owned.name || p.aliases?.includes(owned.name))));
  const choice = owned || (growth && match);
  const terms = match && bloodPurchase(character,match);
  const formula = (owned?.dicePool || match?.dicePool || "").trim();
  const rollable = formula && !/^(?:nenhum[a]?|não se aplica|n\/a|[-—–])\.?$/i.test(formula);
  function selectPower(name:string,id:string,candidate=false) {
    select({branch:name,id,candidate});
    setMessage("");
  }
  const inspector = choice && <aside className={styles.inspector} aria-label={"Detalhes de "+choice.name}>
    <small>{selected?.branch} · Nível {choice.level}</small>
    <h4>{choice.name}</h4>
    {(choice.cost || match?.cost) && <p>Custo de uso · {choice.cost || match?.cost}</p>}
    {match?.duration && <p>Duração · {match.duration}</p>}
    {(owned?.amalgam || match?.amalgam) && <p>Amálgama · {owned?.amalgam || match?.amalgam}</p>}
    {match?.prerequisite && <p>Requer {match.prerequisite}</p>}
    {owned && disc?.name === "Fortitude" && match?.name === "Resiliência" && <p>Vitalidade · +{disc.level} pela Fortitude</p>}
    <MarkdownContent content={choice.description || match?.summary || "Descrição pendente na ficha."}/>
    {rollable && <p>Parada · {formula}</p>}
    {owned && disc && rollable && <button type="button" className="btn-accent" onClick={()=>onRoll(disc,owned.name,formula)}><Dices size={16}/> Rolar</button>}
    {selected?.candidate && growth && match && terms && <>
      <p>Aprendizado · {terms.xp} XP</p>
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
  const branches = growth ? [branch] : character.disciplines.map(d=>d.name);
  return <section className={styles.tree} ref={root} aria-label="Árvore de Sangue">
    <header className={styles.heading}><h3>Árvore de Sangue</h3><div>
      <button type="button" onClick={onCompendium}><BookOpen size={15}/> Compêndio</button>
      {canEdit && <button type="button" disabled={busy} aria-pressed={growth} onClick={()=>{
        if (!growth) setExpanded(branch);
        setEvolving(!growth);select(undefined);setLearned("");setMessage("");
      }}>{growth ? "Voltar à ficha" : "Evoluir com XP"}</button>}
    </div></header>
    {growth && <div className={styles.study}><strong>{character.xpCurrent} XP disponíveis</strong>
      <details><summary>Escolher disciplina · {branch}</summary><div>{Array.from(new Set([...character.disciplines.map(d=>d.name),...catalog.map(p=>p.discipline)])).sort().map(name=>
        <button type="button" key={name} disabled={busy} aria-pressed={branch===name} onClick={e=>{
          setExpanded(name);setBranch(name);select(undefined);setMessage("");e.currentTarget.closest("details")?.removeAttribute("open");
        }}>{name}</button>)}</div></details></div>}
    <div className={styles.layout} data-wide={wide && !!choice}>
      <div className={styles.anatomy}><div className={styles.heart}><BloodHeart/></div>
        {branches.length===0 && <p>Nenhuma disciplina aprendida.</p>}
        {branches.map(name=>{
          const discipline = character.disciplines.find(d=>d.name===name);
          const rating = Math.max(0,Math.min(5,discipline?.level ?? 0));
          const candidates = growth ? catalog.filter(p=>p.discipline===name && bloodPurchase(character,p).reason!=="Já aprendido").sort((a,b)=>a.level-b.level) : [];
          const nodes = [...(discipline?.powers ?? []).map(p=>({power:p,candidate:false})),...candidates.map(p=>({power:p,candidate:true}))];
          return <section key={name} className={styles.branch} data-learned={learned===name}>
            <Vessels name={name}/><h4><button className={styles.branchToggle} type="button" disabled={busy}
              aria-expanded={expanded===name} onClick={()=>{
                setExpanded(expanded===name ? null : name);
                select(undefined);setMessage("");
              }}><WodSymbol src={getDisciplineSymbolSrc(name)}/>{name}
              <small aria-label={rating+" de 5 pontos"}>{"●".repeat(rating)}{"○".repeat(5-rating)}</small><ChevronDown size={16} aria-hidden="true"/></button></h4>
            {expanded===name && <div className={styles.nodes}>{nodes.map(({power,candidate})=>{
              const active = selected?.branch===name && selected?.id===power.id && selected?.candidate===candidate;
              return <Fragment key={String(candidate)+power.id}><button type="button" disabled={busy} data-candidate={candidate} aria-expanded={active}
                onClick={()=>active ? select(undefined) : selectPower(name,power.id,candidate)}><i/>{power.name}{candidate && <small>Nv. {power.level}</small>}</button>
                {!wide && active && inspector}</Fragment>;
            })}{!nodes.length && <p>Nenhum poder registrado.</p>}</div>}
          </section>;
        })}
      </div>{wide && inspector}
    </div><p role="status">{message}</p>
  </section>;
}
