import { RollBeacon, useRollTarget } from "../storyteller/RollBridge";
import { useEffect, useState, type ReactNode } from "react";
import { ChevronDown, Dices, Droplet, Eye, Search } from "lucide-react";
import { VitalEmblem } from "./VitalMarks";
import { ATTRIBUTES, SKILLS } from "@/lib/v5/constants";
import type { CharacterData } from "@/lib/v5/types";
import { damageTrack } from "@/lib/v5/vitalTracks";
import { requestDiceRoll } from "@/lib/dice/dispatch";

function fold(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase();
}

function SecretTests({ pc }: { pc: CharacterData }) {
  const [query, search] = useState("");
  const values = { ...pc.attributes, ...pc.skills };
  const needle = fold(query);
  const matches = [...ATTRIBUTES, ...SKILLS].filter(a =>
    [a.label, ...a.aliases ?? []].some(label => fold(label).includes(needle)));
  return <div className="ns-tests">
    <label><Search size={16} aria-hidden />
      <input type="search" placeholder="Atributo ou perícia" aria-label={"Teste secreto de " + pc.name}
        value={query} onChange={event => search(event.target.value)} />
    </label>
    <div className="ns-attributes">
      {matches.map(({ key, label }) => (
        <button key={key} type="button" disabled={!values[key]}
          onClick={() => requestDiceRoll({ characterId: pc.id, label, v5Pool: values[key], secret: true })}>
          {label} <b>{values[key] ?? 0}</b>
        </button>
      ))}
    </div>
    {!matches.length && <p role="status">Nenhum atributo ou perícia encontrado.</p>}
  </div>;
}

function Member({ pc, cid, cards }: { pc: CharacterData; cid: string; cards: (pc: CharacterData) => ReactNode }) {
  const [view, setView] = useState<"resources" | "tests" | null>(null);
  const health = damageTrack(pc.healthMax, pc.healthSuperficial, pc.healthAggravated);
  const will = damageTrack(pc.willpowerMax, pc.willpowerSuperficial, pc.willpowerAggravated);
  return <article tabIndex={-1} className="ns-card ns-member" data-danger={pc.hunger >= 4} aria-label={pc.name}>
    <RollBeacon pc={pc} system="vtm_v5" onLocate={view === "resources" ? undefined : () => setView("resources")} />
    <button className="ns-profile" type="button" aria-expanded={view === "resources"}
      onClick={() => setView(view === "resources" ? null : "resources")}>
      {pc.avatarUrl ? <img src={pc.avatarUrl} alt=""/> : <span className="ns-initial">{pc.name.slice(0,1)}</span>}
      <span className="ns-person"><b>{pc.name}</b><small>{[pc.clan, pc.playerName].filter(Boolean).join(" · ")}</small></span>
      <span className="ns-pools">
        <span data-alert={health.impaired}><VitalEmblem kind="health"/>Vitalidade <b>{health.remaining}/{health.safeMax}</b></span>
        <span data-alert={will.impaired}><VitalEmblem kind="willpower"/>Vontade <b>{will.remaining}/{will.safeMax}</b></span>
        <span data-alert={pc.hunger >= 4}><Droplet size={16}/>Fome <b key={pc.hunger}>{pc.hunger}/5</b></span>
      </span>
      <ChevronDown size={18} aria-hidden/>
    </button>
    <div className="ns-member-tools">
      <button type="button" aria-expanded={view === "tests"} onClick={() => setView(view === "tests" ? null : "tests")}>
        <Eye size={15}/> Teste secreto
      </button>
      <button type="button" onClick={() => requestDiceRoll({ label: "Frenesi", characterId: pc.id, v5Mode: "Frenesi" })}>
        <Dices size={15}/> Frenesi
      </button>
      <a href={`/c/${cid}/characters/${pc.id}`}>Ficha ↗</a>
    </div>
    {view === "tests" && <SecretTests pc={pc}/>}
    {view === "resources" && <div className="ns-resources">{cards(pc)}</div>}
  </article>;
}

export function NightRoster({ characters, cards, cid }: {
  characters: CharacterData[]; cards: (pc: CharacterData) => ReactNode; cid: string;
}) {
  const [query, search] = useState("");
  const [critical, filter] = useState(false);
  const target = useRollTarget();
  // Keep the requested vampire accessible until the next filter change, even outside the results.
  const [pinned, pin] = useState<string>();
  useEffect(() => {
    if (target && !target.located) pin(target.id);
  }, [target]);
  const visible = characters.filter(pc => (!critical || pc.hunger >= 4) &&
    fold([pc.name, pc.clan, pc.playerName].join(" ")).includes(fold(query)));
  const outside = pinned && !visible.some(pc => pc.id === pinned)
    ? characters.find(pc => pc.id === pinned) : undefined;
  return <>
    <div className="ns-roster-filter">
      <input type="search" value={query} onChange={event => { pin(undefined); search(event.target.value); }}
        placeholder="Nome, clã ou jogador" aria-label="Buscar na coterie"/>
      <button type="button" aria-pressed={critical} onClick={() => { pin(undefined); filter(!critical); }}>
        <Droplet size={15}/> Fome 4–5 · {characters.filter(pc => pc.hunger >= 4).length}
      </button>
    </div>
    {outside && <div className="ns-roster-filter">
      <span>Minificha fora do filtro</span>
      <button type="button" onClick={() => pin(undefined)}>Voltar ao filtro</button>
    </div>}
    {(outside ? [outside, ...visible] : visible).map(pc => <Member key={pc.id} pc={pc} cards={cards} cid={cid}/>)}
    {!outside && !visible.length && <p role="status">Nenhum vampiro corresponde aos filtros.</p>}
  </>;
}
