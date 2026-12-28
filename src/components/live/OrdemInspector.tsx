"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Crosshair, Star } from "lucide-react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { OrdemElementSymbol, getOrdemElementTone } from "@/components/rpg/OrdemElementSymbol";
import { useSceneAction } from "@/components/session/useSceneAction";
import { ArsenalDialog } from "@/components/compendium/Arsenal";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import {
  calcOrdemRitualDt, calcOrdemStats, calcParanormalCost,
  ORDEM_ATTRIBUTES, ORDEM_SKILLS, ORDEM_SKILL_ATTRIBUTE,
  type OrdemRitual, type OrdemSystemData, type OrdemSkillName,
} from "@/lib/systems/ordem";
import { ritualBudget } from "@/lib/systems/ordemCombat";
import { parseOrdemRitual } from "@/lib/systems/ordemRitualParser";
import { castFromShield } from "@/lib/firebase/ordemRitual";
import type { CharacterData } from "@/lib/v5/types";

type Agent = Pick<CharacterData, "id" | "name">;
type Props = {char: Agent; data: OrdemSystemData; tab: string};
const quickSkills = ["Vontade", "Fortitude", "Reflexos", "Ocultismo"] as const;

export function skillRequest(char: Agent, data: OrdemSystemData, skill: OrdemSkillName) {
  const attr = ORDEM_SKILL_ATTRIBUTE[skill];
  return {
    label: skill, characterId: char.id, characterName: char.name, attributeKey: attr,
    skillKey: skill, ordemAttr: data.attributes[attr], ordemBonus: data.skills[skill] ?? 0,
  };
}

function Ritual({ ritual, data, char }: Omit<Props, "tab"> & {ritual: OrdemRitual}) {
  const { campaign, member } = useCampaign();
  const [key, choose] = useState("Normal");
  const [result, show] = useState("");
  const { busy, error, run } = useSceneAction();
  const parsed = useMemo(() => parseOrdemRitual(ritual), [ritual]);
  const version = parsed.versions.find(v => v.key === key) ?? parsed.versions[0];
  const cost = ritual.versions?.[version.key]?.costPe ?? (ritual.costPe == null ? undefined : version.costPe);
  const budget = ritualBudget(data, cost);
  const unit = budget.unit;
  return <details className="op-entry" style={{borderInlineStartColor:getOrdemElementTone(ritual.element)?.color}}>
    <summary>
      <OrdemElementSymbol element={ritual.element} />
      <span>{ritual.name}<small>{ritual.element} · {ritual.circle}º círculo</small></span>
      <b className="font-mono-num">{budget.remaining == null ? "Sem custo informado" : `${cost} ${unit}`}</b>
      <ChevronDown size={16} aria-hidden />
    </summary>
    {parsed.versions.length > 1 && <div className="op-versions">
      {parsed.versions.map(v => <button key={v.key} type="button" disabled={busy} aria-pressed={v.key === version.key}
        onClick={() => {choose(v.key); show("");}}>{v.label}</button>)}
    </div>}
    <p>{[version.execution, version.range, version.target, version.duration, version.resistance].filter(v => v && v !== "—").join(" · ")}</p>
    {version.requirement && <p>{version.requirement}</p>}
    {parsed.cleanBase && <p>{parsed.cleanBase}</p>}
    {version.key !== "Normal" && <p>{version.changeText}</p>}
    {version.damage && <p>{version.damage.label} · {version.damage.formula}</p>}
    {!result && budget.remaining != null && <p className="font-mono-num">
      Ocultismo DT {calcParanormalCost(version.costPe).dt} · {unit} {budget.available} → {budget.allowed ? budget.remaining : "Saldo insuficiente"}
    </p>}
    {!result && <button type="button" className="btn-accent" disabled={busy || !budget.allowed}
      onClick={() => void run(async () => show(await castFromShield(campaign.id, member.uid, char.id, data, ritual, version)))}>
      {busy ? "Conjurando…" : "Conjurar e publicar"}
    </button>}
    {result && <div role="status">{result}<button type="button" onClick={() => show("")}>Preparar novamente</button></div>}
    {error && <p role="alert">{error}</p>}
  </details>;
}

export function OrdemInspector({ char, data, tab }: Props) {
  const { campaign, member } = useCampaign();
  const [search, setSearch] = useState("");
  const [arsenal, openArsenal] = useState(false);
  const storageKey = JSON.stringify(["ordem-skills", member.uid, campaign.id, char.id]);
  const [favorites, setFavorites] = useState<OrdemSkillName[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
      return ORDEM_SKILLS.filter(s => Array.isArray(saved) && saved.includes(s));
    } catch { return []; }
  });
  const unit = data.optionalRules?.determinationPoints ? "PD" : "PE";
  const { peLimit } = calcOrdemStats(data.classe, data.nex, data.attributes.vig, data.attributes.pre, data.survivorStage);
  const roll = (s: OrdemSkillName) => requestDiceRoll(skillRequest(char, data, s));
  const fold = (s:string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
  const skills = ORDEM_SKILLS.filter(s => fold(s).includes(fold(search)))
    .sort((a,b) => Number(favorites.includes(b)) - Number(favorites.includes(a)));
  return <section className="op-agent" aria-label={`${tab} de ${char.name}`}>
    {tab === "Combate" && <>
      <div className="op-facts">
        <span>Deslocamento <b>{data.movement || "—"}</b></span>
        <span>Por turno <b>{peLimit} {unit}</b></span>
      </div>
      <div className="op-quick">
        {quickSkills.map(s => <button type="button" key={s} onClick={() => roll(s)}>{s} <b>+{data.skills[s] ?? 0}</b></button>)}
      </div>
      <details open={arsenal} onToggle={e => openArsenal(e.currentTarget.open)}>
        <summary className="op-weapons-title"><Crosshair size={17} aria-hidden /> Armas da ficha <ChevronDown size={16} aria-hidden /></summary>
        {arsenal && <ArsenalDialog characterId={char.id} canEdit combat={{ammo:!!data.optionalRules?.ammoTracking, strength:data.attributes.for}} />}
      </details>
    </>}
    {tab === "Perícias" && <>
      <div className="op-attributes">{ORDEM_ATTRIBUTES.map(a => <button type="button" key={a.key}
        aria-label={`Testar ${a.label} · ${data.attributes[a.key]}`}
        onClick={() => requestDiceRoll({label:a.label, characterId:char.id, characterName:char.name, attributeKey:a.key, ordemAttr:data.attributes[a.key], ordemBonus:0})}>
        {a.short}<b>{data.attributes[a.key]}</b>
      </button>)}</div>
      <input type="search" className="input-dark" value={search} placeholder="Buscar perícia" aria-label="Buscar perícia" onChange={e => setSearch(e.target.value)} />
      {!skills.length && <p>Nenhuma perícia encontrada.</p>}
      {skills.map(s => {
        const pinned = favorites.includes(s);
        return <div key={s} className="op-skill">
          <button type="button" onClick={() => roll(s)}>{s}<b className="font-mono-num">{ORDEM_SKILL_ATTRIBUTE[s].toUpperCase()} +{data.skills[s] ?? 0}</b></button>
          <button type="button" aria-label={`Favoritar ${s}`} aria-pressed={pinned} onClick={() => {
            const next = pinned ? favorites.filter(f => f !== s) : [...favorites,s];
            setFavorites(next);
            try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* mantém nesta sessão */ }
          }}><Star size={16} fill={pinned ? "currentColor" : "none"}/></button>
        </div>;
      })}
    </>}
    {tab === "Rituais" && <>
      <p>DT dos rituais <b>{calcOrdemRitualDt(data.nex, data.attributes.pre, data.classe, data.survivorStage)}</b> · Limite {peLimit} {unit}/turno</p>
      {!data.rituals.length && <p>Nenhum ritual registrado.</p>}
      {data.rituals.map(r => <Ritual key={r.id} ritual={r} char={char} data={data}/>)}
    </>}
    {tab === "Poderes" && <>
      {!data.abilities.length && <p>Nenhum poder ou habilidade registrado.</p>}
      {data.abilities.map(a => <details className="op-entry" key={a.id}>
        <summary><OrdemElementSymbol element={a.element}/><span>{a.name}<small>{a.element}</small></span>
          {a.costPe != null && a.costPe !== "" && <b>{/^\d+$/.test(a.costPe) ? `${a.costPe} ${unit}` : a.costPe}</b>}
          <ChevronDown size={16} aria-hidden />
        </summary>
        <p>{a.description || "Sem descrição na ficha."}</p>
      </details>)}
    </>}
  </section>;
}
