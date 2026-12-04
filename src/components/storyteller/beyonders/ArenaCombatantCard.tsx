"use client";
import { useEffect, useState } from "react";
import {
  resolveDynamicGuard,
  type GuardStance,
  type combatResources,
} from "../../../../packages/beyonders-sheet/combat";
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
  const hp = c.isEnemy
    ? c.hp + "/" + c.maxHp
    : sheet
      ? sheet.resources.vitality.current + "/" + sheet.resources.vitality.max
      : "Indisponível";
  return (
    <article className="grid gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-3">
      <header className="flex justify-between gap-2">
        <strong>{c.name}</strong>
        <span>{c.isEnemy ? "Criatura" : "Personagem"}</span>
      </header>
      <p>
        PV {hp}
        {sheet &&
          " · PE " +
            sheet.resources.spirituality.current +
            "/" +
            sheet.resources.spirituality.max}{" "}
        · Guarda {c.guardValue}
      </p>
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
              Rolar guarda {guard && "(" + guard.pool + ")"}
            </button>
            {onForce && <button onClick={onForce}>Forçar teste</button>}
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
          onClick={() => setModal("damage")}
        >
          {c.isEnemy ? "Aplicar dano com absorção" : "Aplicar dano / curar"}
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
          {c.actedThisPhase ? "Já agiu" : "Marcar ação"}
        </button>
        <button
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
          Retirar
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
          title={c.name + " · Vitalidade"}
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
                <select name="mode" className="input-dark">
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
                defaultValue={1}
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
                defaultValue={0}
              />
            </label>
            <button className="btn-accent" disabled={busy}>
              Aplicar
            </button>
          </form>
        </Modal>
      )}
    </article>
  );
}
