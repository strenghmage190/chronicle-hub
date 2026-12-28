"use client";

import { useEffect, useMemo, useState } from "react";
import type { CharacterData, EnemyAttack, NpcPublic } from "@/lib/v5/types";
import { logDiceRoll, logSecretDiceRoll } from "@/lib/firebase/dice";
import { actionPayload } from "./ordemRollLog";
import { arsenalCommit } from "@/lib/firebase/ordemArsenal";
import { saveCombat, watchCombat } from "@/lib/firebase/ordemCombat";
import { useCampaign } from "../providers/CampaignProvider";
import { useToast } from "../ui/ToastProvider";
import { OrdemInitiativeShortcuts } from "../live/OrdemInitiativeShortcuts";
import { useInitiative } from "../live/useInitiative";
import { ordemEdition, readOrdemDossier } from "../character/ordemDossierData";
import { ShieldSeal } from "../devkit/OrdemShieldSeal";
import { Initiative } from "../devkit/OrdemInitiative";
import { useOrdemRollContext } from "./useOrdemRollContext";
import { subscribeNpcStatblock } from "@/lib/firebase/npcStatblocks";
import type { Fighter } from "../devkit/ordemEncounter";
import type { Edition } from "../devkit/ordemRoll";
import { copyAttack, loadEncounter, splitEncounter } from "./ordemLiveEncounter";
import "../devkit/ordem-clues.css";

function ForgeAttacks({ cid, npc, edition, row, update }: {
  cid: string; npc: string; edition: Edition; row: Fighter; update: (next: Fighter) => void;
}) {
  const [open, toggle] = useState(false);
  const [attacks, receive] = useState<EnemyAttack[] | null>();
  const [skill, choose] = useState("");
  useEffect(() => {
    if (!open) return;
    receive(undefined);
    return subscribeNpcStatblock(cid, npc, block => receive(
      block?.enabled && block.system === "ordem_paranormal" ? block.attacks ?? [] : []
    ), () => receive(null));
  }, [cid, npc, open]);
  const actions = edition === "vigilia" ? row.vigilia?.actions : row.profile?.actions;
  return <details className="oth" onToggle={e => toggle(e.currentTarget.open)}>
    <summary>Copiar ataques da Forja</summary>
    {open && (attacks === undefined ? <small>Consultando ficha…</small> :
      attacks === null ? <small role="alert">Ficha privada indisponível.</small> :
      !attacks.length ? <small>Sem ataques de Ordem na Forja.</small> : <>
        {edition === "vigilia" && <label>Perícia da Vigília para substituir o teste original
          <select value={skill} onChange={e => choose(e.target.value)}>
            <option value="">Escolha a perícia</option>
            {Object.keys(row.vigilia?.skills ?? { Luta:6 }).map(s => <option key={s}>{s}</option>)}
          </select>
        </label>}
        {attacks.map(a => {
          const exists = actions?.some(r => r.name === a.name);
          return <button type="button" key={a.id} disabled={exists || (edition === "vigilia" && !skill)}
            onClick={() => update(copyAttack(row, a, edition, skill))}>
            {exists ? "Já incluído" : "+ Copiar"} · {a.name} · {a.poolOrFormula} · {a.damageFormula}
          </button>;
        })}
        <small>Revise a ação e salve o participante. A ficha da Forja permanece intacta.</small>
      </>)}
  </details>;
}

function combatant(char: CharacterData, cid: string, member: { uid: string; displayName: string }) {
  const edition = ordemEdition(char.systemData?.ordemEdition);
  const { meters, defense, value: score, equipped, ammo, traits } = readOrdemDossier(char, edition);
  const unit = meters.determination ? "PD" : "PE";
  const arsenal = {
    edition, ammo, traits, cursed: meters.cursed, effort: { unit, balance: meters.determination ? meters.pd : meters.pe },
    persist: arsenalCommit(cid, member, { id: char.id, edition, ammo, unit, cursed: meters.cursed, fromShield: true }),
  };
  return { shortcuts: <details className="oiq-tests" key={char.id}>
    <summary aria-label={"Testes e habilidades de " + char.name}>Testes e habilidades</summary>
    <OrdemInitiativeShortcuts character={char}/>
  </details>, arsenal, pv: meters.pv, pvMax: meters.pvMax, defense, score, activePowers: meters.activePowers, equipped };
}

export default function OrdemLiveCombat({ characters, npcs, health, openForge }: {
  openForge: () => void;
  characters: CharacterData[]; npcs: NpcPublic[]; health: (id: string, delta: number) => void;
}) {
  const { campaign, member } = useCampaign();
  const { pushToast } = useToast();
  const cid = campaign.id;
  const { scene, saving, save } = useInitiative(cid);
  const roster = useMemo(() => characters.filter(c => c.system === "ordem_paranormal" && !c.isPrivate), [characters]);
  const { context, setHost } = useOrdemRollContext(roster);
  const { edition } = context;
  const agents = useMemo(() => roster.map(c => combatant(c, cid, member)), [roster, cid, member]);
  const [content, receive] = useState<string>();
  const [failed, fail] = useState(false);
  const [busy, wait] = useState(false);
  useEffect(() => watchCombat(cid, receive, () => fail(true)), [cid]);
  const state = useMemo(() => {
    if (!scene || content === undefined) return;
    try {
      return loadEncounter(scene, edition, content ? JSON.parse(content) : null, roster.map(c => c.id), npcs);
    } catch { return null; }
  }, [scene, edition, content, roster, npcs]);
  if (failed || state === null) return <p role="alert">Registro privado indisponível. Use a iniciativa clássica.</p>;
  if (!scene || !state || content === undefined) return <p role="status">Carregando combate…</p>;
  return <>
    <div ref={setHost} inert={busy || saving}/>
    <div {...context.skin} inert={busy || saving}>
      <div className="osh">
        <div className="ol-sheet osh-line ordo-scene">
          <span>{scene.sceneName}<small>{busy || saving ? "Salvando…" : "Notas privadas"}</small></span>
          <button type="button" className="osh-action" aria-haspopup="dialog" onClick={openForge}>
            <ShieldSeal name="ameaca" /> Forja de inimigos
          </button>
          <button aria-pressed={scene.active} onClick={() => save({ ...scene, active: !scene.active })}>
            {scene.active ? "Cena ao vivo" : "Ativar na mesa"}
          </button>
        </div>
        <Initiative revision={JSON.stringify([scene.updatedAt, roster.map((c, i) => [c.id, agents[i].arsenal.edition, agents[i].equipped.map(w => w.key ?? w.name)])])}
          conditions={id => {
            const entry = scene.entries.find(e => e.id === id);
            return entry?.conditions.map(label => entry.deadlines?.some(d => d.label === label && d.due)
              ? label + " · revisar" : label).join(" · ") ?? "";
          }}
          context={context} agents={agents} guard={0} state={state}
          health={(i, hp) => health(roster[i].id, hp - agents[i].pv)}
          forge={(row, update) => {
            const npc = scene.entries.find(entry => entry.id === row.id)?.npcId;
            return npc && <ForgeAttacks key={JSON.stringify([cid,npc,edition])} cid={cid} npc={npc}
              edition={edition} row={row} update={update}/>;
          }}
          recordAction={async (actor, target, name, secret, roll) => {
            await (secret ? logSecretDiceRoll : logDiceRoll)(cid, actionPayload(member, edition, actor, target, name, roll));
          }}
          save={async (next, effect) => {
            wait(true);
            try {
              const split = splitEncounter(scene, next, effect);
              await saveCombat(cid, member.uid, split.scene, content, JSON.stringify(split.privateState));
              return true;
            } catch (e) {
              pushToast({ variant: "error", title: e instanceof Error && !("code" in e) ? e.message : "Falha ao salvar combate." });
              return false;
            } finally { wait(false); }
          }}/>
      </div>
    </div>
  </>;
}
