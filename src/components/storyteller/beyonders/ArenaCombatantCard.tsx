"use client";
import { useEffect, useState } from "react";
import {
  calcAbsorptionReduction,
  resolveDynamicGuard,
  type GuardStance,
  type combatResources,
} from "../../../../packages/beyonders-sheet/combat";
import { Shield, Dices, Droplet, Check, X, Skull } from "lucide-react";
import {
  getPathwaySymbolSrc,
  getOsotArt,
  getPathwayTarotCard,
} from "@/lib/systems/beyondersAssets";
import { Modal } from "@/components/ui/Modal";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { subscribeBeyondersResources } from "@/lib/firebase/beyondersResources";
import {
  applyBeyondersDamage,
  healBeyondersCharacter,
} from "@/lib/firebase/beyondersCombatActions";
import {
  resolveEnemyDamage,
  type BeyondersCombatant,
  type BeyondersCombatSession,
} from "@/lib/systems/beyondersArena";
import { enemySequence } from "@/lib/systems/beyondersEnemy";
import { BeyondersEnemySheet } from "./BeyondersEnemySheet";

export type Change = (
  transition: (s: BeyondersCombatSession) => BeyondersCombatSession,
) => Promise<void>;
export type Run = (
  operation: () => Promise<unknown>,
  done?: () => void,
) => void;
type Props = {
  c: BeyondersCombatant;
  campaignId: string;
  change: Change;
  run: Run;
  onForce?: () => void;
  canAct: boolean;
  busy: boolean;
};
export function ArenaCombatantCard({
  c,
  campaignId,
  change,
  run,
  onForce,
  canAct,
  busy,
}: Props) {
  const [sheet, setSheet] = useState<{
    resources: ReturnType<typeof combatResources>;
    agent: object;
  }>();
  const [modal, setModal] = useState<"damage" | "sheet" | null>(null);
  const characterId = c.isEnemy ? undefined : c.characterId;
  useEffect(() => {
    if (characterId)
      return subscribeBeyondersResources(
        campaignId,
        characterId,
        (resources, agent) =>
          setSheet(resources && agent ? { resources, agent } : undefined),
      );
  }, [campaignId, characterId]);
  const mutate = (fn: (row: BeyondersCombatant) => BeyondersCombatant) =>
    change((s) => ({
      ...s,
      combatants: s.combatants.map((row) =>
        row.internalId === c.internalId ? fn(row) : row,
      ),
    }));
  const guard = sheet && resolveDynamicGuard(c.guardStance, sheet.agent);
  const [amount, setAmount] = useState(1),
    [absorption, setAbsorption] = useState(0),
    [healing, setHealing] = useState(false);
  const vitality = c.isEnemy
    ? { current: c.hp, max: c.maxHp }
    : sheet?.resources.vitality;
  const pe = sheet?.resources.spirituality;
  const pathway = sheet?.resources.primaryPathway;
  const emblem = getPathwaySymbolSrc(pathway);
  const portrait =
    c.avatarUrl ||
    (!c.isEnemy && pathway && getPathwayTarotCard(pathway)?.src) ||
    getOsotArt(c.isEnemy ? c.creatureId : c.internalId);
  const reduction = calcAbsorptionReduction(
    absorption,
    c.isEnemy
      ? enemySequence(c.enemySnapshot)
      : (sheet?.resources.sequence ?? 9),
  );
  const impact = healing ? amount : -Math.max(0, amount - reduction);
  return (
    <article
      className="lotm-combatant-card"
      data-kind={c.isEnemy ? "threat" : "character"}
    >
      <header className="flex items-center gap-3">
        <span className="relative shrink-0">
          <img
            src={portrait}
            alt=""
            className="size-12 rounded-lg object-cover"
          />
          {emblem && (
            <img
              src={emblem}
              alt={pathway}
              className="absolute -bottom-1 -right-1 size-5 rounded-full bg-black"
            />
          )}
        </span>
        <div className="min-w-0">
          <strong className="font-display">{c.name}</strong>
          <div className="lotm-chip-row">
            <span className="lotm-chip">
              {c.isEnemy && <Skull size={12} />}{" "}
              {c.isEnemy ? "Ameaça" : "Personagem"}
            </span>
            <span className="lotm-chip">
              {c.actedThisPhase ? "✓ Agiu" : "⏳ Pronta"}
            </span>
          </div>
        </div>
      </header>
      {(
        [
          ["PV", vitality, "hp"],
          ["PE", pe, "pe"],
        ] as const
      ).map(
        ([label, stat, kind]) =>
          stat && (
            <div key={label}>
              <div className="flex justify-between text-xs">
                <strong>{label}</strong>
                <span className="font-mono-num">
                  {stat.current}/{stat.max}
                </span>
              </div>
              <div className="lotm-bar-track">
                <div
                  className={"lotm-bar-fill-" + kind}
                  style={{
                    width:
                      Math.max(
                        0,
                        Math.min(
                          100,
                          (100 * stat.current) / Math.max(1, stat.max),
                        ),
                      ) + "%",
                  }}
                />
              </div>
            </div>
          ),
      )}
      {!vitality && <span>PV indisponíveis</span>}
      <span className="lotm-chip self-start">
        <Shield size={14} /> Guarda <strong>{c.guardValue}</strong>
      </span>
      {c.conditions.length > 0 && <p>{c.conditions.join(", ")}</p>}
      <fieldset
        disabled={busy}
        className="flex flex-wrap items-center gap-3 text-sm"
      >
        {!c.isEnemy && (
          <>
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
            <button
              disabled={!guard}
              onClick={() =>
                guard &&
                requestDiceRoll({
                  label: guard.stanceLabel,
                  characterId,
                  characterName: c.name,
                  rollContext: {
                    kind: "guard",
                    guardStance: c.guardStance,
                    sequence: sheet!.resources.sequence,
                  },
                  beyondersPool: {
                    d6: guard.attributeDice,
                    d10: guard.skillDice,
                    d12: 0,
                    sequence: sheet!.resources.sequence,
                  },
                  onBeyondersSaved: (successes) => {
                    run(() =>
                      mutate((row) =>
                        row.guardStance === c.guardStance
                          ? { ...row, guardValue: successes }
                          : row,
                      ),
                    );
                    return true;
                  },
                })
              }
            >
              <Shield size={15} /> Rolar guarda{" "}
              {guard && "(" + guard.pool + ")"}
            </button>
            {onForce && (
              <button onClick={onForce}>
                <Dices size={15} /> Forçar teste
              </button>
            )}
          </>
        )}
        {c.isEnemy && (
          <>
            <button onClick={() => setModal("sheet")}>Ficha da criatura</button>
            {c.enemySnapshot.attacks.map((a, i) => (
              <button
                key={i}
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
                {a.name} · {a.dicePool} dados
              </button>
            ))}
          </>
        )}
        <button
          disabled={!c.isEnemy && !sheet}
          onClick={() => {
            setAmount(1);
            setAbsorption(0);
            setHealing(false);
            setModal("damage");
          }}
        >
          <Droplet size={15} />{" "}
          {c.isEnemy ? "Aplicar dano com absorção" : "Dano / Cura"}
        </button>
        <button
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
        <button
          className="lotm-btn-danger"
          onClick={() =>
            run(() =>
              change((s) => ({
                ...s,
                combatants: s.combatants.filter(
                  (row) => row.internalId !== c.internalId,
                ),
              })),
            )
          }
        >
          <X size={15} /> Retirar
        </button>
      </fieldset>
      {modal === "sheet" && c.isEnemy && (
        <Modal open title={c.name} onClose={() => setModal(null)}>
          <BeyondersEnemySheet enemy={c.enemySnapshot} />
        </Modal>
      )}
      {modal === "damage" && (
        <Modal
          open
          title={"Dano / Cura · " + c.name}
          onClose={() => setModal(null)}
        >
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
                      ? healBeyondersCharacter(
                          campaignId,
                          c.characterId,
                          rawDamage,
                        )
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
                  onClick={() =>
                    setAmount((value) => Math.max(0, value + delta))
                  }
                >
                  {delta > 0 ? "+" : ""}
                  {delta}
                </button>
              ))}
            </div>
            <output aria-live="polite">
              {healing ? "Cura" : "Dano após absorção"} · {Math.abs(impact)} PV
              {vitality &&
                " · PV finais " +
                  Math.min(
                    vitality.max,
                    Math.max(0, vitality.current + impact),
                  )}
            </output>
            <button className="lotm-btn-gold" disabled={busy || amount <= 0}>
              Confirmar
            </button>
          </form>
        </Modal>
      )}
    </article>
  );
}
