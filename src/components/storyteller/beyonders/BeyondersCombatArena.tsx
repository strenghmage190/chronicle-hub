"use client";
import { safeUuid } from "@/lib/utils";
import { BookOpen, Plus, Pause, Flag, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import {
  createCombatSession,
  deleteCombatSession,
  updateCombatSession,
  subscribeCombatSessions,
  cancelPendingChallenge,
  subscribeCampaignPendingChallenges,
} from "@/lib/firebase/beyondersCombat";
import {
  createBeyondersCreature,
  subscribeBeyondersCreatures,
} from "@/lib/firebase/beyondersCreatures";
import { loadBeyondersResources } from "@/lib/firebase/beyondersResources";
import { cleanSheetValue } from "@/lib/systems/beyonders";
import type { CharacterData } from "@/lib/v5/types";
import type { Enemy } from "@/lib/systems/beyondersEnemy";
import {
  advanceCollectivePhase,
  startCollectiveConflict,
  type Side,
  type BeyondersCombatSession,
  type BeyondersCombatant,
  type BeyondersPendingChallenge,
} from "@/lib/systems/beyondersArena";
import { BeyondersStressTestModal } from "./BeyondersStressTestModal";
import { BeyondersBestiaryModal } from "./BeyondersBestiaryModal";
import {
  ArenaCombatantCard,
  type Change,
  type Run,
} from "./ArenaCombatantCard";
import { ArenaObjectives } from "./ArenaObjectives";

export default function BeyondersCombatArena({
  campaignId,
  characters,
  onForce,
}: {
  campaignId: string;
  characters: CharacterData[];
  onForce: (c: CharacterData) => void;
}) {
  const [sessions, setSessions] = useState<BeyondersCombatSession[]>([]),
    [selection, select] = useState("");
  const [creatures, setCreatures] = useState<Enemy[]>([]),
    [decrees, setDecrees] = useState<BeyondersPendingChallenge[]>([]);
  const [modal, setModal] = useState<
    "new" | "delete" | "bestiary" | "stress" | null
  >(null);
  const [starter, setStarter] = useState<Side>("beyonders"),
    [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const { pushToast } = useToast();
  useEffect(() => {
    const fail = (e: Error) =>
      pushToast({ title: e.message, variant: "error" });
    const offs = [
      subscribeCombatSessions(campaignId, setSessions, fail),
      subscribeBeyondersCreatures(campaignId, setCreatures, fail),
      subscribeCampaignPendingChallenges(campaignId, setDecrees, fail),
    ];
    return () => offs.forEach((off) => off());
  }, [campaignId, pushToast]);
  const session = sessions.find((s) => s.id === selection) ?? sessions[0];
  const run: Run = async (op, done) => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      await op();
      done?.();
    } catch (e) {
      pushToast({ title: String(e), variant: "error" });
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  const update: Change = (fn) =>
    updateCombatSession(campaignId, session.id, fn);
  const change: Change = (fn) =>
    update((s) => {
      if (s.status !== "active") throw Error("A sessão não está ativa.");
      return fn(s);
    });
  const add = (row: BeyondersCombatant) =>
    change((s) => {
      if (s.combatants.some((c) => c.internalId === row.internalId))
        throw Error("Personagem já presente.");
      return { ...s, combatants: [...s.combatants, row] };
    });
  const base = {
    guardValue: 0,
    guardStance: "esquiva" as const,
    actedThisPhase: false,
    conditions: [],
  };
  const addEnemy = (e: Enemy) =>
    add({
      ...base,
      internalId: safeUuid(),
      isEnemy: true,
      creatureId: e.id,
      enemySnapshot: cleanSheetValue(e) as Enemy,
      name: e.name,
      avatarUrl: e.imageUrl ?? null,
      hp: e.healthPoints,
      maxHp: e.healthPoints,
    });
  const activeEnemies =
    session?.combatants.flatMap((c) =>
      c.isEnemy && c.hp > 0
        ? [{ ...c.enemySnapshot, id: c.internalId, healthPoints: c.hp }]
        : [],
    ) ?? [];
  const pcs = characters.filter((c) => c.system === "beyonders");
  return (
    <section className="lotm-arena-scope lotm-arena-stage grid gap-4 rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-4 text-[var(--text-primary)]">
      <header className="flex flex-wrap items-center gap-3">
        <h2 className="mr-auto text-lg">Arena de Combate</h2>
        <button onClick={() => setModal("new")}>
          <Plus size={15} />
          Criar sessão
        </button>
        <button
          disabled={!activeEnemies.length}
          onClick={() => setModal("stress")}
        >
          ⚔️ Simular Encontro
        </button>
      </header>
      {sessions.length > 0 && (
        <select
          className="input-dark"
          aria-label="Sessão de combate"
          value={session.id}
          onChange={(e) => {
            select(e.target.value);
            setModal(null);
          }}
        >
          {sessions.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} ·{" "}
              {s.status === "active"
                ? "Ativa"
                : s.status === "paused"
                  ? "Pausada"
                  : "Finalizada"}
            </option>
          ))}
        </select>
      )}
      {session && (
        <div key={session.id} className="grid gap-4">
          <div className="flex flex-wrap gap-4">
            <strong>{session.location}</strong>
            {session.status !== "finished" && (
              <>
                <button
                  disabled={busy}
                  onClick={() =>
                    run(() =>
                      update((s) =>
                        s.status === "finished"
                          ? s
                          : {
                              ...s,
                              status:
                                s.status === "paused" ? "active" : "paused",
                            },
                      ),
                    )
                  }
                >
                  <Pause size={15} />{" "}
                  {session.status === "paused" ? "Retomar" : "Pausar"}
                </button>
                <button
                  disabled={busy}
                  onClick={() =>
                    run(() => update((s) => ({ ...s, status: "finished" })))
                  }
                >
                  <Flag size={15} /> Finalizar
                </button>
              </>
            )}
            <button
              className="lotm-btn-danger"
              onClick={() => setModal("delete")}
            >
              Excluir sessão
            </button>
          </div>
          <fieldset
            disabled={session.status !== "active" || busy}
            className="grid gap-4 disabled:opacity-70"
          >
            <div
              className="lotm-round-banner"
              data-turn={
                session.activePhase === "narrador"
                  ? "narrator"
                  : session.activePhase
              }
            >
              {session.activePhase === "idle" ? (
                <>
                  <select
                    className="input-dark"
                    aria-label="Quem inicia"
                    value={starter}
                    onChange={(e) => setStarter(e.target.value as Side)}
                  >
                    <option value="beyonders">Beyonders iniciam</option>
                    <option value="narrador">Narrador inicia</option>
                  </select>
                  <button
                    className="lotm-btn-gold"
                    onClick={() =>
                      run(() =>
                        change((s) => startCollectiveConflict(s, starter)),
                      )
                    }
                  >
                    Iniciar conflito
                  </button>
                </>
              ) : (
                <>
                  <strong>
                    Rodada {session.round} ·{" "}
                    {session.activePhase === "beyonders"
                      ? "Turno dos Beyonders"
                      : "Turno do Narrador"}
                  </strong>
                  <button
                    onClick={() =>
                      run(() =>
                        change((s) =>
                          s.round === session.round &&
                          s.activePhase === session.activePhase
                            ? advanceCollectivePhase(s)
                            : s,
                        ),
                      )
                    }
                  >
                    <ChevronRight size={15} />{" "}
                    {session.activePhase === session.roundStarter
                      ? "Próximo turno"
                      : "Fim de rodada"}
                  </button>
                </>
              )}
            </div>
            <div className="flex flex-wrap gap-3">
              <select
                value=""
                className="input-dark"
                aria-label="Adicionar personagem"
                onChange={(e) => {
                  const pc = pcs.find((c) => c.id === e.target.value);
                  if (pc)
                    run(async () => {
                      const { vitality } = await loadBeyondersResources(
                        campaignId,
                        pc.id,
                      );
                      await add({
                        ...base,
                        isEnemy: false,
                        internalId: pc.id,
                        characterId: pc.id,
                        name: pc.name,
                        avatarUrl: pc.avatarUrl ?? null,
                        hp: vitality.current,
                        maxHp: vitality.max,
                      });
                    });
                }}
              >
                <option value="">Adicionar personagem…</option>
                {pcs
                  .filter(
                    (pc) =>
                      !session.combatants.some((c) => c.internalId === pc.id),
                  )
                  .map((pc) => (
                    <option value={pc.id} key={pc.id}>
                      {pc.name}
                    </option>
                  ))}
              </select>
              <select
                value=""
                className="input-dark"
                aria-label="Adicionar criatura"
                onChange={(e) => {
                  const creature = creatures.find(
                    (c) => c.id === e.target.value,
                  );
                  if (creature) run(() => addEnemy(creature));
                }}
              >
                <option value="">Adicionar criatura salva…</option>
                {creatures.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <button onClick={() => setModal("bestiary")}>
                <BookOpen size={15} /> Abrir bestiário
              </button>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {session.combatants.map((c) => {
                const pc =
                  !c.isEnemy && pcs.find((p) => p.id === c.characterId);
                return (
                  <ArenaCombatantCard
                    key={c.internalId}
                    c={c}
                    campaignId={campaignId}
                    change={change}
                    run={run}
                    busy={busy}
                    canAct={
                      session.activePhase ===
                      (c.isEnemy ? "narrador" : "beyonders")
                    }
                    onForce={pc ? () => onForce(pc) : undefined}
                  />
                );
              })}
            </div>
            <ArenaObjectives
              objectives={session.objectives}
              change={change}
              run={run}
              busy={busy}
            />
          </fieldset>
        </div>
      )}
      {decrees.length > 0 && (
        <details>
          <summary>Decretos da campanha</summary>
          {decrees.map((c) => (
            <p key={c.id}>
              {c.characterName} · {c.label} ·{" "}
              {c.status === "resolved"
                ? c.resultSummary
                : c.status === "postponed"
                  ? "Adiado"
                  : "Pendente"}{" "}
              {c.status === "pending" && (
                <button
                  onClick={() =>
                    run(() => cancelPendingChallenge(campaignId, c.id))
                  }
                >
                  Cancelar
                </button>
              )}
            </p>
          ))}
        </details>
      )}
      {modal === "new" && (
        <Modal
          open
          title="Criar sessão de combate"
          onClose={() => setModal(null)}
        >
          <form
            className="grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              run(
                async () =>
                  select(
                    await createCombatSession(
                      campaignId,
                      String(f.get("name")),
                      String(f.get("location")),
                    ),
                  ),
                () => setModal(null),
              );
            }}
          >
            <label>
              Nome
              <input
                autoFocus
                className="input-dark w-full"
                required
                maxLength={120}
                name="name"
              />
            </label>
            <label>
              Local
              <input
                className="input-dark w-full"
                maxLength={200}
                name="location"
              />
            </label>
            <button disabled={busy} className="lotm-btn-gold">
              Criar sessão
            </button>
          </form>
        </Modal>
      )}
      {modal === "delete" && session && (
        <Modal
          open
          title={"Excluir " + session.name + "?"}
          onClose={() => setModal(null)}
        >
          <p>Os turnos, criaturas e objetivos desta sessão serão removidos.</p>
          <button
            disabled={busy}
            onClick={() =>
              run(
                () => deleteCombatSession(campaignId, session.id),
                () => setModal(null),
              )
            }
          >
            Confirmar exclusão
          </button>
        </Modal>
      )}
      {modal === "bestiary" && session && (
        <BeyondersBestiaryModal
          arenaImport
          busy={busy}
          onClose={() => setModal(null)}
          onClone={(e) =>
            run(
              () => createBeyondersCreature(campaignId, e),
              () =>
                pushToast({
                  title: "Criatura salva na campanha",
                  variant: "success",
                }),
            )
          }
          onInitiative={(e) =>
            run(
              () => addEnemy(e),
              () => setModal(null),
            )
          }
        />
      )}
      {modal === "stress" && session && (
        <BeyondersStressTestModal
          requireRealParty
          campaignId={campaignId}
          characters={characters}
          initialCreatures={activeEnemies}
          campaignCreatures={creatures}
          onClose={() => setModal(null)}
        />
      )}
    </section>
  );
}
