"use client";
import { useRef, useState } from "react";
import { VampModal } from "../character/wizard/V5Poster";
import { huntingPool, resonance } from "@/lib/v5/nightRituals";
import { getV5RemorsePool } from "@/lib/v5/rules";
import { rollV5RouseCheck, rollV5Pool } from "@/lib/dice/engine";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { confirmV5Judgment } from "@/lib/firebase/dice";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { requireFirebaseDb } from "@/lib/firebase/config";
import { doc, runTransaction, serverTimestamp } from "firebase/firestore";
import type { CharacterData, V5ActiveResonance } from "@/lib/v5/types";
import { safeUuid } from "@/lib/utils";

export function NightRituals({ pc, uid }: { pc: CharacterData; uid: string }) {
  const [ritual, open] = useState("");
  const [result, show] = useState("");
  const [error, fail] = useState("");
  const [card, reveal] = useState<V5ActiveResonance>();
  const [fed, feed] = useState(false);
  const [pinned, pin] = useState(false);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const hunt = huntingPool(pc);
  const [pool, setPool] = useState(hunt.pool);
  const [dt, difficulty] = useState(3);
  const remorse = ritual === "Remorso";
  const awakening = ritual === "Despertar";
  const dice = getV5RemorsePool(pc.humanity, pc.stains);
  const disabled = !pc.stains && !pc.humanityImpaired;
  async function work(fn: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    fail("");
    try {
      await fn();
    } catch (e) {
      fail(formatFirebaseError(e));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  async function roll() {
    const actor = { rollerUid: uid, rollerName: pc.name, system: "vtm_v5" as const };
    if (awakening) {
      const r = rollV5RouseCheck();
      const text = r.passed
        ? "Despertou em paz"
        : pc.hunger >= 5
          ? "Fome 5 — Torpor ou frenesi de fome"
          : "+1 Fome";
      await confirmV5Judgment(
        pc.campaignId,
        false,
        {
          ...actor,
          label: "Despertar da noite",
          rollType: "v5_rouse",
          summary: r.summary,
          details: { die: r.die, passed: r.passed, characterId: pc.id },
          outcome: r.passed ? "success" : "failure",
        },
        pc.id,
        r.passed ? undefined : "hunger",
        safeUuid(),
      );
      show(r.die + " · " + text);
    } else {
      const r = rollV5Pool(dice, 0, 1);
      await confirmV5Judgment(
        pc.campaignId,
        false,
        {
          ...actor,
          label: "Remorso",
          rollType: "v5_pool",
          summary: r.summary,
          details: {
            normalDice: r.normalDice,
            hungerDice: [],
            difficulty: 1,
            modo: "Remorso",
            characterId: pc.id,
          },
          outcome: r.outcome,
        },
        pc.id,
        r.successes ? "remorsePass" : "remorseFail",
        safeUuid(),
      );
      show(
        r.normalDice.join(" · ") +
          (r.successes ? " — Consciência intacta" : " — Humanidade −1. Um passo mais perto da Besta."),
      );
    }
  }
  async function apply(sticker: boolean) {
    const db = requireFirebaseDb();
    const ref = doc(db, "campaigns", pc.campaignId, "characters", pc.id);
    await runTransaction(db, async (tx) => {
      const row = await tx.get(ref);
      if (!row.exists()) throw Error("Ficha indisponível");
      if (!sticker && row.get("hunger") <= 1)
        throw Error("Reduzir a Fome abaixo de 1 exige decisão do Narrador.");
      tx.update(
        ref,
        sticker
          ? { "systemData.activeResonance": card, updatedAt: serverTimestamp() }
          : {
              hunger: row.get("hunger") - 1,
              "systemData.activeResonance": pinned ? card : null,
              updatedAt: serverTimestamp(),
            },
      );
    });
    if (sticker) pin(true);
    else feed(true);
  }
  return (
    <>
      {["Despertar", "Caçar", "Remorso"].map((name) => (
        <button
          key={name}
          disabled={busy || (name === "Remorso" && disabled)}
          data-stained={(name === "Remorso" && !disabled) || undefined}
          onClick={() => {
            open(name);
            fail("");
            show("");
            reveal(undefined);
            feed(false);
            pin(false);
            setPool(hunt.pool);
          }}
        >
          {name}
        </button>
      ))}
      {ritual && (
        <VampModal
          title={awakening ? "19:00 · Despertar da noite" : remorse ? "Teste de Remorso" : "Caçar na rua"}
          variant={remorse ? "dossie" : "sangue"}
          size={remorse || awakening ? "sm" : "md"}
          close={() => open("")}
        >
          <div className="nb-ritual">
            {remorse || awakening ? (
              <>
                {result ? (
                  <strong className={result.includes("−1") ? "nb-loss" : ""}>{result}</strong>
                ) : (
                  <>
                    <p>
                      {awakening
                        ? "1d10 · Fome " + pc.hunger + "/5"
                        : dice + "d10 sem Fome · " + pc.stains + " Mancha(s) · DT 1"}
                    </p>
                    <button disabled={busy || (remorse && disabled)} onClick={() => void work(roll)}>
                      {busy ? "Registrando…" : awakening ? "Rolar Rouse" : "Rolar Remorso"}
                    </button>
                  </>
                )}
              </>
            ) : card ? (
              <>
                <strong>
                  {card.humor} · {card.intensity}
                </strong>
                <p>
                  {card.disciplines} · {card.bonus}
                </p>
                <button
                  disabled={busy || fed || pc.hunger <= 1}
                  onClick={() => void work(() => apply(false))}
                >
                  {fed
                    ? "Fome reduzida"
                    : pc.hunger <= 1
                      ? "Fome mínima · consulte o Narrador"
                      : "Saciar 1 de Fome"}
                </button>
                {card.intensity !== "Efêmera" && (
                  <button disabled={busy || pinned} onClick={() => void work(() => apply(true))}>
                    {pinned ? "✓ Adesivo ativo" : "Colar adesivo (+1 dado)"}
                  </button>
                )}
              </>
            ) : (
              <>
                <p>
                  {pc.predatorType} · {hunt.label}
                </p>
                <label>
                  Parada{" "}
                  <input
                    type="number"
                    min={1}
                    max={25}
                    value={pool}
                    onChange={(e) => setPool(Number(e.target.value))}
                  />
                </label>
                <select aria-label="Bairro" value={dt} onChange={(e) => difficulty(Number(e.target.value))}>
                  <option value={2}>Beco · DT 2</option>
                  <option value={3}>Centro · DT 3</option>
                  <option value={4}>Área vigiada / SI · DT 4</option>
                </select>
                <button
                  disabled={!Number.isInteger(pool) || pool < 1 || pool > 25}
                  onClick={() => {
                    open("");
                    requestDiceRoll({
                      characterId: pc.id,
                      label: "Caça · " + hunt.label,
                      v5Pool: pool,
                      v5Difficulty: dt,
                      onHunt: () => {
                        reveal(resonance());
                        open("Caçar");
                      },
                    });
                  }}
                >
                  Rolar na bandeja
                </button>
              </>
            )}
            {error && <p role="alert">{error}</p>}
          </div>
        </VampModal>
      )}
    </>
  );
}
