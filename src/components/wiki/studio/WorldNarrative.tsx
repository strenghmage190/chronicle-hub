import { useState } from "react";
import { templatesFor } from "./worldTemplates";
import { MentionText } from "../MentionText";
import { RichWikiEditor } from "./RichWikiEditor";
import { EntityGallery } from "./EntityGallery";
import type { Article, Kind } from "./worldData";
import type { WikiMentionTarget } from "@/lib/wiki/mentions";
import { parseNpcRoll } from "@/lib/wiki/npcRoll";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { getSystemWikiLabels } from "@/lib/systems/catalog";
import type { CampaignSystem } from "@/lib/systems/types";

type NarrativeKey = "publicBio" | "appearance" | "personality" | "motivations" | "quickStats" | "description" | "atmosphere" | "rules" | "hooks" | "philosophy";
type Section = [NarrativeKey, string, number, string?];
export function WorldNarrative({ article, kind, edit, gm, change, targets, system, spotlight }: {
  article: Article; kind: Kind; edit: boolean; gm: boolean; change: (p: Partial<Article>) => void;
  targets: WikiMentionTarget[]; system: CampaignSystem; spotlight?: (url: string, caption: string) => void;
}) {
  const [expanded, setExpanded] = useState<string[]>([]);
  const preset = templatesFor(system, kind).find(t => t.tags.some(tag => article.tags?.includes(tag)));
  const [secret, setSecret] = useState(false);
  const sections: Record<Kind, Section[]> = {
    npc: [["publicBio","Biografia pública",25000],["appearance","Aparência física",5000],
      ["personality","Personalidade, voz e trejeitos",5000,"Como soa a voz? O que denuncia o nervosismo?"],
      ["motivations","Motivações, objetivos e ganchos",5000,"O que deseja agora? O que teme perder?"],
      ["quickStats","Paradas rápidas",4000,system === "assimilacao" ? "Ataque: 2d6+1d10" : "Intimidar: 7"]],
    location: [["description","Descrição",25000],["atmosphere","Atmosfera sensorial",5000],
      ["rules",getSystemWikiLabels(system).locationRulesLabel,3000],["hooks","Ganchos e rumores",5000]],
    faction: [["philosophy","Filosofia e história",25000]],
  };
  return <div className="min-w-0 space-y-5">
    {!edit && kind === "npc" && article.quote?.trim() && (
      <blockquote className="rounded-xl border-l-2 border-[var(--accent)] bg-[var(--bg-raised)]/40 px-4 py-3 text-sm italic text-[var(--text-secondary)]">
        “{article.quote.trim()}”
      </blockquote>
    )}
    {sections[kind].map(([key,label,maxLength,placeholder],i) => {
    const text = article[key] ?? "";
    if (!text && !edit) return null;
    if (edit && i && !text && !expanded.includes(key) && !preset?.sections.includes(key)) return <button type="button" key={key} className="studio-add" onClick={()=>setExpanded(v=>[...v,key])}>+ Adicionar seção · {label}</button>;
    return <section key={key}><h3 className="studio-heading">{label}</h3>
      {edit ? <RichWikiEditor value={text} onChange={v=>change({[key]:v})} targets={targets} maxLength={maxLength} placeholder={placeholder} /> :
        key === "quickStats" && gm ? <div className="space-y-2">
          <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={secret} onChange={e=>setSecret(e.target.checked)}/> Rolagem secreta</label>
          <div className="divide-y divide-[var(--border)]/60 rounded-xl border border-[var(--border)] bg-[var(--bg-raised)]/40 px-3 py-1">
            {text.split("\n").filter((l)=>l.trim()).map((line,index)=>{
              const roll=parseNpcRoll(line,article.name,system);
              return <div key={index} className="flex items-center justify-between gap-2 py-1.5 text-sm"><span>{line}</span>{roll &&
                <button type="button" className="studio-add shrink-0" onClick={()=>requestDiceRoll({...roll,secret})}>🎲 Rolar</button>}</div>;
            })}
          </div>
        </div> : <MentionText text={text} targets={targets} onSpotlightImage={spotlight} />}
    </section>;
  })}
    <EntityGallery images={article.gallery ?? []} editMode={edit} onChange={gallery=>change({gallery})} onSpotlightImage={spotlight}/>
  </div>;
}
