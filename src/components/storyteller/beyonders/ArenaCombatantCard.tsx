"use client";
import { useState } from "react";
import {
  calcAbsorptionReduction,
  resolveDynamicGuard,
  type GuardStance,
} from "../../../../packages/beyonders-sheet/combat";
import { Shield, Dices, Droplet, Check, Skull, Hourglass, ExternalLink } from "lucide-react";
import { getPathwaySymbolSrc, getOsotArt, getPathwayTarotCard } from "@/lib/systems/beyondersAssets";
import { Modal } from "@/components/ui/Modal";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { ConditionDuration } from "@/components/live/ConditionDuration";
import { nextDeadline } from "@/lib/systems/conditionTurns";
import Link from "next/link";
import { InspectorTabs, ResourceBar } from "@/components/live/CombatRoster";
import { ArenaTraits } from "./ArenaTraits";
import { useShieldStats } from "./useShieldStats";
import type { AgentData } from "../../../../packages/beyonders-sheet/types";
import { applyBeyondersDamage, healBeyondersCharacter } from "@/lib/firebase/beyondersCombatActions";
import {
  resolveEnemyDamage,
  type BeyondersCombatant,
  type BeyondersCombatSession,
} from "@/lib/systems/beyondersArena";
import { enemySequence } from "@/lib/systems/beyondersEnemy";
import { BeyondersEnemySheet } from "./BeyondersEnemySheet";

export type Change = (transition: (s: BeyondersCombatSession) => BeyondersCombatSession) => Promise<void>;
export type Run = (operation: () => Promise<unknown>, done?: () => void) => void;
type Props = {
  c: BeyondersCombatant;
  adjustEnemy(delta: number): void;
  campaignId: string;
  change: Change;
  run: Run;
  onForce?: () => void;
  readOnly: boolean;
  canAct: boolean;
  busy: boolean;
};
export function ArenaCombatantCard({
  c,
  campaignId,
  adjustEnemy,
  change,
  run,
  onForce,
  readOnly,
  canAct,
  busy,
}: Props) {
  const [tab, setTab] = useState("Combate");
  const [modal, setModal] = useState<"damage" | "sheet" | null>(null);
  const characterId = c.isEnemy ? undefined : c.characterId;
  const { stats, agent, adjust } = useShieldStats(campaignId, characterId);
  const mutate = (fn: (row: BeyondersCombatant) => BeyondersCombatant) =>
    change((s) => ({
      ...s,
      combatants: s.combatants.map((row) => (row.internalId === c.internalId ? fn(row) : row)),
    }));
  const guard = agent && resolveDynamicGuard(c.guardStance, agent);
  const [amount, setAmount] = useState(1),
    [absorption, setAbsorption] = useState(0),
    [healing, setHealing] = useState(false);
  const vitality = c.isEnemy
    ? { current: c.hp, max: c.maxHp }
    : stats && { current: stats.values.vitality, max: stats.max.vitality };

  const pathway = stats?.pathway;
  const emblem = getPathwaySymbolSrc(pathway);
  const portrait =
    c.avatarUrl ||
    (!c.isEnemy && pathway && getPathwayTarotCard(pathway)?.src) ||
    getOsotArt(c.isEnemy ? c.creatureId : c.internalId);
  const reduction = calcAbsorptionReduction(
    absorption,
    c.isEnemy ? enemySequence(c.enemySnapshot) : (stats?.sequence ?? 9),
  );
  const shownSequence = c.isEnemy ? String(c.enemySnapshot.recommendedSequence ?? "").trim() : stats?.sequence;
  const sequence = c.isEnemy ? enemySequence(c.enemySnapshot) : (stats?.sequence ?? 9);
  const defense = c.isEnemy ? c.enemySnapshot.defense : guard?.pool;
  const soak = c.isEnemy ? c.enemySnapshot.absorption : agent?.character.absorption;
  const initiativePool = c.isEnemy ? c.enemySnapshot.initiative : agent?.character.initiative;
  const quickRolls = [
    { label: "Guarda", value: defense, d6: guard?.attributeDice ?? 0, d10: c.isEnemy ? defense : guard?.skillDice, kind: "guard" },
    { label: "Absorção", value: soak, d6: 0, d10: soak, kind: "absorption" },
    { label: "Iniciativa", value: initiativePool, d6: initiativePool, d10: 0, kind: "skill" },
  ] as const;
  const impact = healing ? amount : -Math.max(0, amount - reduction);
  return (
    <article className="lotm-combatant-card" data-kind={c.isEnemy ? "threat" : "character"}>
      <header className="flex items-center gap-3">
        <img className="ws-scene-portrait" src={portrait} alt="" />
        <span className="relative shrink-0">
          <span className="ws-portrait"><img src={portrait} alt="" className="size-12 object-cover" /></span>
          {emblem && (
            <img
              src={emblem}
              alt={pathway}
              className="absolute -bottom-1 -right-1 size-5 rounded-full bg-black"
            />
          )}
        </span>
        <div className="min-w-0">
          <strong className="font-display wrap-anywhere">{c.name}</strong>
          {(!c.isEnemy || (shownSequence != null && shownSequence !== "" && shownSequence !== "—")) && (
            <div className="text-xs text-[var(--text-secondary)]">
              {!c.isEnemy && (pathway || "Mundano")}
              {!c.isEnemy && shownSequence != null && " · "}
              {shownSequence != null && <>Seq. <span className="font-mono-num">{shownSequence}</span></>}
            </div>
          )}
          {characterId && (
            <Link
              className="ws-sheet-link text-xs text-[var(--accent-muted)]"
              href={`/c/${campaignId}/characters/${characterId}`}
            >
              <ExternalLink size={14} /> Ficha completa
            </Link>
          )}
          <div className="lotm-chip-row">
            <span className="lotm-chip">
              {c.isEnemy && <Skull size={12} />} {c.isEnemy ? "Ameaça" : "Personagem"}
            </span>
            <span className="lotm-chip">{c.actedThisPhase ? <Check size={14} /> : <Hourglass size={14} />}{c.actedThisPhase ? "Agiu" : "Pronto para agir"}</span>
          </div>
        </div>
      </header>
      <fieldset className="grid min-w-0 gap-1" disabled={readOnly}>
        {vitality && (
          <ResourceBar
            label="Vitalidade"
            {...vitality}
            color="#b91c1c"
            adjust={c.isEnemy ? adjustEnemy : (d) => adjust("vitality", d)}
          />
        )}
        {stats && (
          <>
            <ResourceBar
              label="Espiritualidade"
              current={stats.values.spirituality}
              max={stats.max.spirituality}
              color="#1d4ed8"
              adjust={(d) => adjust("spirituality", d)}
            />
            <ResourceBar
              label="Vontade"
              current={stats.values.willpower}
              max={stats.max.willpower}
              color="#7e22ce"
              adjust={(d) => adjust("willpower", d)}
            />
          </>
        )}
      </fieldset>
      <InspectorTabs tab={tab} select={setTab} />
      {tab !== "Combate" && <fieldset disabled={readOnly}>
        <ArenaTraits c={c} agent={agent as unknown as AgentData | undefined} tab={tab} />
      </fieldset>}
      {tab === "Combate" && (
        <>
          {!vitality && <span>PV indisponíveis</span>}
          <div className="shield-kpis">
            {quickRolls.map(({label, value, d6, d10, kind}) =>
              <div key={label}>
                <span>{kind === "guard" ? "Guarda ativa" : label}</span>
                <strong className="font-mono-num">{kind === "guard" ? c.guardValue : typeof value === "number" ? value : "—"}</strong>
                <button className="btn-ghost-glass" type="button" disabled={readOnly || busy || typeof value !== "number" || value <= 0}
                  aria-label={`Rolar ${label} de ${c.name}${kind === "guard" && typeof value === "number" ? ` (${value}d)` : ""}`}
                onClick={() => requestDiceRoll({
                  label: kind === "guard" && guard ? guard.stanceLabel : label,
                  npcRoll: c.isEnemy, characterId, characterName: c.name,
                  beyondersPool: { d6: Number(d6) || 0, d10: Number(d10) || 0, d12: 0, sequence },
                  rollContext: { kind, sequence, ...(kind === "guard" && { guardStance:c.guardStance }) },
                  ...(kind === "guard" && { onBeyondersSaved: (successes: number) => {
                    run(() => mutate(row => row.guardStance === c.guardStance ? {...row,guardValue:successes} : row));
                    return true;
                  }}),
                })}>
                  <Dices size={14} /> Rolar {kind === "guard" && typeof value === "number" && <span className="font-mono-num">({value}d)</span>}
                </button>
              </div>)}
          </div>
          <fieldset disabled={busy || readOnly} className="shield-action-grid">
            {!c.isEnemy && (
              <>
                <h4 className="w-full">Defesa</h4>
                <select
                  className="input-dark"
                  aria-label={"Postura de " + c.name}
                  value={c.guardStance}
                  onChange={(e) => {
                    const stance = e.target.value as GuardStance;
                    run(() =>
                      mutate((row) => ({
                        ...row,
                        guardStance: stance,
                        guardValue: 0,
                      })),
                    );
                  }}
                >
                  <option value="esquiva">Esquiva</option>
                  <option value="aparo">Aparo</option>
                  <option value="muralha">Muralha</option>
                </select>


              </>
            )}
            {c.isEnemy && (
              <>
                {c.enemySnapshot.attacks.length > 0 && <h4 className="w-full">Ataques</h4>}
                {c.enemySnapshot.attacks.map((a, i) => (
                  <div className="shield-attack" key={i}>
                    <span className="min-w-0 wrap-anywhere">
                      <strong className="font-display">{a.name}</strong>
                      <small>Dano <span className="font-mono-num">{a.damage}</span></small>
                    </span>
                    <button type="button" className="btn-ghost-glass ws-attack-roll" aria-label={`Rolar ${a.name}, ${a.dicePool} dados`}
                    onClick={() =>
                      requestDiceRoll({
                        label: a.name,
                        npcRoll: true,
                        characterName: c.name,
                        beyondersPool: {
                          d6: 0,
                          d10: a.dicePool,
                          d12: 0,
                          sequence: enemySequence(c.enemySnapshot),
                        },
                        rollContext: {
                          kind: "attack",
                          attackName: a.name,
                          sequence: enemySequence(c.enemySnapshot),
                        },
                        damageFormula: a.damage,
                      })
                    }
                  >
                      <Dices size={16} /> Rolar <span className="font-mono-num">{a.dicePool}d</span>
                    </button>
                  </div>
                ))}
              </>
            )}
            <h4 className="w-full">Ações do mestre</h4>
            <button type="button" className="btn-ghost-glass shield-damage-trigger"
              title={c.isEnemy ? "Aplicar dano com absorção" : "Dano / Cura com absorção"}
              disabled={!c.isEnemy && !agent}
              onClick={() => {
                setAmount(1);
                setAbsorption(0);
                setHealing(false);
                setModal("damage");
              }}
            >
              <Droplet size={15} /> {c.isEnemy ? "Aplicar dano" : "Dano / Cura"}
            </button>
            {c.isEnemy && <button type="button" className="btn-ghost-glass" onClick={() => setModal("sheet")}>Ficha da criatura</button>}
                {onForce && (
                  <button type="button" className="btn-ghost-glass" onClick={onForce}>
                    <Dices size={15} /> Forçar teste
                  </button>
                )}
            <button
              type="button"
              className="btn-ghost-glass"
              disabled={!canAct}
              aria-pressed={c.actedThisPhase}
              onClick={() =>
                run(() =>
                  mutate((row) => ({
                    ...row,
                    actedThisPhase: !row.actedThisPhase,
                  })),
                )
              }
            >
              <Check size={15} /> {c.actedThisPhase ? "Já agiu" : "Marcar ação"}
            </button>
          </fieldset>
          {!c.isEnemy && <fieldset disabled={readOnly}>
            <ArenaTraits c={c} agent={agent as unknown as AgentData | undefined} tab={tab} />
          </fieldset>}
          <details className="ws-inspector-note"><summary>Condições{c.conditions.length ? " · "+c.conditions.join(", ") : ""}</summary>
            <fieldset disabled={readOnly || busy} className="scene-form">
              <form className="scene-actions" onSubmit={e=>{e.preventDefault();const form=e.currentTarget,label=String(new FormData(form).get("condition")).trim();
                if(label)run(()=>mutate(row=>({...row,conditions:[...new Set([...row.conditions,label])]})),()=>form.reset());}}>
                <label>Nova condição<input name="condition" maxLength={70} required/></label><button>Aplicar</button></form>
              <ConditionDuration labels={c.conditions} deadlines={c.deadlines} anchors={[{id:"beyonders",name:"Beyonders"},{id:"narrador",name:"Narrador"}]}
                change={(label,anchor)=>run(()=>change(s=>({...s,combatants:s.combatants.map(row=>row.internalId!==c.internalId?row:{
                  ...row,deadlines:[...(row.deadlines??[]).filter(d=>d.label!==label),...(anchor?[s.activePhase==="idle"?{label,anchor,round:1}:nextDeadline(label,anchor,s.round,[s.roundStarter,s.roundStarter==="narrador"?"beyonders":"narrador"],s.activePhase)]:[])]})})))} />
              {c.conditions.map(label=><button key={label} onClick={()=>run(()=>mutate(row=>({...row,conditions:row.conditions.filter(x=>x!==label),deadlines:(row.deadlines??[]).filter(d=>d.label!==label)})))}>Encerrar {label}</button>)}
            </fieldset></details>
          {c.isEnemy && c.enemySnapshot.notes?.trim() && (
            <section className="ws-inspector-note">
              <h4>Tática de combate</h4>
              <p className="whitespace-pre-wrap wrap-anywhere">{c.enemySnapshot.notes}</p>
            </section>
          )}
        </>
      )}
      {modal === "sheet" && c.isEnemy && (
        <Modal open title={c.name} onClose={() => setModal(null)}>
          <BeyondersEnemySheet enemy={c.enemySnapshot} />
        </Modal>
      )}
      {modal === "damage" && (
        <Modal open maxWidthClass="max-w-md shield-dialog" title={"Dano / Cura · " + c.name} onClose={() => setModal(null)}>
          <form
            className="grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const rawDamage = Number(f.get("amount")),
                absorptionSuccesses = Number(f.get("absorption"));
              run(
                () =>
                  c.isEnemy
                    ? mutate((row) =>
                        resolveEnemyDamage(
                          row,
                          rawDamage,
                          absorptionSuccesses,
                          enemySequence(c.enemySnapshot),
                        ),
                      )
                    : f.get("mode") === "heal"
                      ? healBeyondersCharacter(campaignId, c.characterId, rawDamage)
                      : applyBeyondersDamage(campaignId, c.characterId, {
                          rawDamage,
                          absorptionSuccesses,
                        }),
                () => setModal(null),
              );
            }}
          >
            {!c.isEnemy && (
              <label>
                Operação
                <select
                  name="mode"
                  className="input-dark"
                  value={healing ? "heal" : "damage"}
                  onChange={(e) => setHealing(e.target.value === "heal")}
                >
                  <option value="damage">Dano</option>
                  <option value="heal">Cura</option>
                </select>
              </label>
            )}
            <label>
              Pontos de vida
              <input
                className="input-dark w-full"
                type="number"
                required
                min={0}
                name="amount"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
              />
            </label>
            <label>
              Sucessos de absorção no dano
              <input
                className="input-dark w-full"
                type="number"
                required
                min={0}
                name="absorption"
                disabled={healing}
                value={absorption}
                onChange={(e) => setAbsorption(Number(e.target.value))}
              />
            </label>
            <div className="lotm-chip-row">
              {[-5, -1, 1, 5].map((delta) => (
                <button
                  key={delta}
                  type="button"
                  onClick={() => setAmount((value) => Math.max(0, value + delta))}
                >
                  {delta > 0 ? "+" : ""}
                  {delta}
                </button>
              ))}
            </div>
            <output aria-live="polite">
              {healing ? "Cura" : "Dano após absorção"} · {Math.abs(impact)} PV
              {vitality && " · PV finais " + Math.min(vitality.max, Math.max(0, vitality.current + impact))}
            </output>
            <span className="text-sm">Alvo · <strong>{c.name}</strong></span>
            <button className={healing ? "shield-heal" : "shield-damage"} disabled={busy || amount <= 0}>
              {healing ? "Aplicar cura" : "Aplicar dano"}
            </button>
          </form>
        </Modal>
      )}
    </article>
  );
}
